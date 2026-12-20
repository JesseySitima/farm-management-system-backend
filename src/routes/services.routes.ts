
import { Router } from "express";

import {
  getServices,
  getServiceById,
  createService,
  updateService,
  deactivateService,
  reactivateService,
  type ServicePricingType,
} from "../services/services.service.js";

import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

const validPricingTypes: ServicePricingType[] = [
  "fixed",
  "per_unit",
  "per_batch",
  "both",
  "custom",
];

// GET ALL SERVICES
router.get("/", authenticateToken, async (req, res) => {
  try {
    const includeInactive =
      req.query.include_inactive === "true";

    const categoryId =
      typeof req.query.category_id === "string"
        ? req.query.category_id
        : undefined;

    const services = await getServices(
      includeInactive,
      categoryId
    );

    res.status(200).json({
      success: true,
      data: services,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve services",
    });
  }
});

// GET SERVICE BY ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const serviceId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    const service = await getServiceById(serviceId);

    res.status(200).json({
      success: true,
      data: service,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Service not found",
    });
  }
});

// CREATE SERVICE
router.post("/", authenticateToken, async (req, res) => {
  try {
    const {
      category_id,
      service_code,
      name,
      description,
      pricing_type,
      default_price,
    } = req.body;

    if (
      typeof service_code !== "string" ||
      !service_code.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Service code is required",
      });
      return;
    }

    if (
      typeof name !== "string" ||
      !name.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Service name is required",
      });
      return;
    }

    if (
      category_id !== undefined &&
      category_id !== null &&
      typeof category_id !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Category ID must be a valid string",
      });
      return;
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Description must be a string",
      });
      return;
    }

    if (!validPricingTypes.includes(pricing_type)) {
      res.status(400).json({
        success: false,
        message: "Invalid service pricing type",
      });
      return;
    }

    if (
      default_price !== undefined &&
      (
        typeof default_price !== "number" ||
        !Number.isFinite(default_price) ||
        default_price < 0
      )
    ) {
      res.status(400).json({
        success: false,
        message: "Default price must be a valid non-negative number",
      });
      return;
    }

    const service = await createService({
      category_id,
      service_code,
      name,
      description,
      pricing_type,
      default_price,
    });

    res.status(201).json({
      success: true,
      message: "Service created successfully",
      data: service,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to create service",
    });
  }
});

// UPDATE SERVICE
router.patch("/:id", authenticateToken, async (req, res) => {
  try {
    const serviceId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    const {
      category_id,
      service_code,
      name,
      description,
      pricing_type,
      default_price,
      is_active,
    } = req.body;

    if (
      category_id !== undefined &&
      category_id !== null &&
      typeof category_id !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Category ID must be a valid string",
      });
      return;
    }

    if (
      service_code !== undefined &&
      (typeof service_code !== "string" || !service_code.trim())
    ) {
      res.status(400).json({
        success: false,
        message: "Service code must be a non-empty string",
      });
      return;
    }

    if (
      name !== undefined &&
      (typeof name !== "string" || !name.trim())
    ) {
      res.status(400).json({
        success: false,
        message: "Service name must be a non-empty string",
      });
      return;
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Description must be a string",
      });
      return;
    }

    if (
      pricing_type !== undefined &&
      !validPricingTypes.includes(pricing_type)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid service pricing type",
      });
      return;
    }

    if (
      default_price !== undefined &&
      (
        typeof default_price !== "number" ||
        !Number.isFinite(default_price) ||
        default_price < 0
      )
    ) {
      res.status(400).json({
        success: false,
        message: "Default price must be a valid non-negative number",
      });
      return;
    }

    if (
      is_active !== undefined &&
      typeof is_active !== "boolean"
    ) {
      res.status(400).json({
        success: false,
        message: "is_active must be a boolean",
      });
      return;
    }

    if (
      category_id === undefined &&
      service_code === undefined &&
      name === undefined &&
      description === undefined &&
      pricing_type === undefined &&
      default_price === undefined &&
      is_active === undefined
    ) {
      res.status(400).json({
        success: false,
        message: "At least one field must be provided",
      });
      return;
    }

    const service = await updateService(serviceId, {
      category_id,
      service_code,
      name,
      description,
      pricing_type,
      default_price,
      is_active,
    });

    res.status(200).json({
      success: true,
      message: "Service updated successfully",
      data: service,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update service",
    });
  }
});

// DEACTIVATE SERVICE
router.patch(
  "/:id/deactivate",
  authenticateToken,
  async (req, res) => {
    try {
      const serviceId = Array.isArray(req.params.id)
        ? req.params.id[0]
        : req.params.id;

      const service = await deactivateService(serviceId);

      res.status(200).json({
        success: true,
        message: "Service deactivated successfully",
        data: service,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to deactivate service",
      });
    }
  }
);

// REACTIVATE SERVICE
router.patch(
  "/:id/reactivate",
  authenticateToken,
  async (req, res) => {
    try {
      const serviceId = Array.isArray(req.params.id)
        ? req.params.id[0]
        : req.params.id;

      const service = await reactivateService(serviceId);

      res.status(200).json({
        success: true,
        message: "Service reactivated successfully",
        data: service,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to reactivate service",
      });
    }
  }
);

export default router;
