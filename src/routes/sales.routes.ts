
import { Router } from "express";
import {
  createSale,
  getSales,
  getSaleById,
  getShopSalesAnalytics,
} from "../services/sales.service.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

// GET ALL SALES
router.get("/", authenticateToken, async (_req, res) => {
  try {
    const sales = await getSales();

    res.status(200).json({
      success: true,
      data: sales,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve sales",
    });
  }
});

// GET SHOP SALES ANALYTICS
router.get("/analytics", authenticateToken, async (req, res) => {
  try {
    const startDate = req.query.start_date;
    const endDate = req.query.end_date;
    const shopId = req.query.shop_id;

    if (
      typeof startDate !== "string" ||
      typeof endDate !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "start_date and end_date are required",
      });
      return;
    }

    const isValidDate = (date: string) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;

      const parsed = new Date(`${date}T00:00:00.000Z`);

      return (
        !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === date
      );
    };

    if (!isValidDate(startDate) || !isValidDate(endDate)) {
      res.status(400).json({
        success: false,
        message: "Dates must be valid and use YYYY-MM-DD format",
      });
      return;
    }

    if (startDate > endDate) {
      res.status(400).json({
        success: false,
        message: "start_date cannot be after end_date",
      });
      return;
    }

    if (shopId !== undefined && typeof shopId !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid shop_id",
      });
      return;
    }

    const analytics = await getShopSalesAnalytics(
      startDate,
      endDate,
      typeof shopId === "string" ? shopId : undefined
    );

    res.status(200).json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve shop sales analytics",
    });
  }
});

// GET SALE BY ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const saleId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    const sale = await getSaleById(saleId);

    res.status(200).json({
      success: true,
      data: sale,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Sale not found",
    });
  }
});

// CREATE SALE
router.post("/", authenticateToken, async (req, res) => {
  try {
    const userId = res.locals.authenticatedUser?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authenticated user not found",
      });
      return;
    }

    const sale = await createSale(req.body, userId);

    res.status(201).json({
      success: true,
      message: "Sale completed successfully",
      data: sale,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to process sale",
    });
  }
});

export default router;
