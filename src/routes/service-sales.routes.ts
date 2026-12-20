
import { Router } from "express";
import { authenticateToken } from "../middleware/auth.middleware.js";

import {
  getAllServiceSales,
  getServiceSaleById,
  createServiceSale,
  cancelServiceSale,
} from "../services/service-sales.service.js";

const router = Router();

// GET ALL SERVICE SALES
router.get("/", authenticateToken, async (req, res) => {
  try {
    const {
      farm_id,
      status,
      payment_status,
      start_date,
      end_date,
    } = req.query;

    const sales = await getAllServiceSales({
      farm_id: typeof farm_id === "string" ? farm_id : undefined,
      status: typeof status === "string" ? status : undefined,
      payment_status:
        typeof payment_status === "string" ? payment_status : undefined,
      start_date:
        typeof start_date === "string" ? start_date : undefined,
      end_date: typeof end_date === "string" ? end_date : undefined,
    });

    return res.status(200).json({
      success: true,
      data: sales,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch service sales.",
    });
  }
});

// GET SERVICE SALE BY ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const id = String(req.params.id);

    const sale = await getServiceSaleById(id);

    return res.status(200).json({
      success: true,
      data: sale,
    });
  } catch (error: any) {
    return res.status(404).json({
      success: false,
      message: error.message || "Failed to fetch service sale.",
    });
  }
});

// CREATE SERVICE SALE
router.post("/", authenticateToken, async (req, res) => {
  try {
    const authenticatedUser = res.locals.authenticatedUser;

    const sale = await createServiceSale({
      ...req.body,
      sold_by: authenticatedUser.id,
    });

    return res.status(201).json({
      success: true,
      message: "Service sale created successfully.",
      data: sale,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to create service sale.",
    });
  }
});

// CANCEL SERVICE SALE
router.patch("/:id/cancel", authenticateToken, async (req, res) => {
  try {
    const id = String(req.params.id);

    const sale = await cancelServiceSale(id);

    return res.status(200).json({
      success: true,
      message: "Service sale cancelled successfully.",
      data: sale,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to cancel service sale.",
    });
  }
});

export default router;
