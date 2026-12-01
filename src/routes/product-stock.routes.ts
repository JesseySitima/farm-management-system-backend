import { Router } from "express";
import {
  getProductStockBalances,
  getFarmProductStock,
  getShopProductStock,
  getProductStockInTransit,
  getProductStockMovements,
} from "../services/product-stock.service.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

// GET ALL PRODUCT STOCK BALANCES
router.get("/balances", authenticateToken, async (_req, res) => {
  try {
    const balances = await getProductStockBalances();

    res.status(200).json({
      success: true,
      data: balances,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to retrieve stock balances",
    });
  }
});

// GET FARM PRODUCT STOCK
router.get("/farm/:farmId", authenticateToken, async (req, res) => {
  try {
    const stock = await getFarmProductStock(req.params.farmId as string);

    res.status(200).json({
      success: true,
      data: stock,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to retrieve farm stock",
    });
  }
});

// GET SHOP PRODUCT STOCK
router.get("/shop/:shopId", authenticateToken, async (req, res) => {
  try {
    const stock = await getShopProductStock(req.params.shopId as string);

    res.status(200).json({
      success: true,
      data: stock,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to retrieve shop stock",
    });
  }
});

// GET PRODUCT STOCK IN TRANSIT
router.get("/in-transit", authenticateToken, async (_req, res) => {
  try {
    const stock = await getProductStockInTransit();

    res.status(200).json({
      success: true,
      data: stock,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to retrieve transit stock",
    });
  }
});

// GET PRODUCT STOCK MOVEMENT HISTORY
router.get("/movements", authenticateToken, async (_req, res) => {
  try {
    const movements = await getProductStockMovements();

    res.status(200).json({
      success: true,
      data: movements,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to retrieve stock movements",
    });
  }
});

export default router;