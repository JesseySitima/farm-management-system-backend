
import { Router } from "express";

import {
  getServiceCategories,
  getServiceCategoryById,
  createServiceCategory,
  updateServiceCategory,
  deactivateServiceCategory,
  reactivateServiceCategory,
} from "../services/service-categories.service.js";

import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

// GET ALL SERVICE CATEGORIES
router.get("/", authenticateToken, async (req, res) => {
  try {
    const includeInactive =
      req.query.include_inactive === "true";

    const categories = await getServiceCategories(includeInactive);

    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve service categories",
    });
  }
});

// GET SERVICE CATEGORY BY ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const categoryId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    const category = await getServiceCategoryById(categoryId);

    res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Service category not found",
    });
  }
});

// CREATE SERVICE CATEGORY
router.post("/", authenticateToken, async (req, res) => {
  try {
    const { name, description } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      res.status(400).json({
        success: false,
        message: "Category name is required",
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

    const category = await createServiceCategory({
      name,
      description,
    });

    res.status(201).json({
      success: true,
      message: "Service category created successfully",
      data: category,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to create service category",
    });
  }
});

// UPDATE SERVICE CATEGORY
router.patch("/:id", authenticateToken, async (req, res) => {
  try {
    const categoryId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    const { name, description, is_active } = req.body;

    if (
      name !== undefined &&
      (typeof name !== "string" || !name.trim())
    ) {
      res.status(400).json({
        success: false,
        message: "Category name must be a non-empty string",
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
      name === undefined &&
      description === undefined &&
      is_active === undefined
    ) {
      res.status(400).json({
        success: false,
        message: "At least one field must be provided",
      });
      return;
    }

    const category = await updateServiceCategory(categoryId, {
      name,
      description,
      is_active,
    });

    res.status(200).json({
      success: true,
      message: "Service category updated successfully",
      data: category,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update service category",
    });
  }
});

// DEACTIVATE SERVICE CATEGORY
router.patch(
  "/:id/deactivate",
  authenticateToken,
  async (req, res) => {
    try {
      const categoryId = Array.isArray(req.params.id)
        ? req.params.id[0]
        : req.params.id;

      const category = await deactivateServiceCategory(categoryId);

      res.status(200).json({
        success: true,
        message: "Service category deactivated successfully",
        data: category,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to deactivate service category",
      });
    }
  }
);

// REACTIVATE SERVICE CATEGORY
router.patch(
  "/:id/reactivate",
  authenticateToken,
  async (req, res) => {
    try {
      const categoryId = Array.isArray(req.params.id)
        ? req.params.id[0]
        : req.params.id;

      const category = await reactivateServiceCategory(categoryId);

      res.status(200).json({
        success: true,
        message: "Service category reactivated successfully",
        data: category,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to reactivate service category",
      });
    }
  }
);

export default router;
