
import {
  Router,
  Request,
  Response as ExpressResponse,
} from "express";

import {
  getStockMovements,
  getStockBalances,
  createStockIssue,
  createStockAdjustment,
} from "../services/stock-movement.service";

const router = Router();

// Get stock movement history
router.get("/", async (_req: Request, res: ExpressResponse) => {
  try {
    const movements = await getStockMovements();

    return res.status(200).json({
      success: true,
      message: "Stock movements retrieved successfully",
      data: movements,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve stock movements",
    });
  }
});

// Get current stock balances
router.get("/balances", async (_req: Request, res: ExpressResponse) => {
  try {
    const balances = await getStockBalances();

    return res.status(200).json({
      success: true,
      message: "Stock balances retrieved successfully",
      data: balances,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve stock balances",
    });
  }
});

// Check stock availability
router.get("/availability", async (req: Request, res: ExpressResponse) => {
  try {
    const { farm_id, inventory_item_id, required_quantity } = req.query;

    if (
      typeof farm_id !== "string" ||
      typeof inventory_item_id !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Farm ID and inventory item ID are required",
      });
    }

    const requiredQuantity = Number(required_quantity ?? 0);

    if (!Number.isFinite(requiredQuantity) || requiredQuantity < 0) {
      return res.status(400).json({
        success: false,
        message: "Required quantity must be a valid non-negative number",
      });
    }

    const balances = await getStockBalances(
      farm_id,
      inventory_item_id
    );

    const balance = balances[0];

    const availableStock = balance
      ? Number(balance.current_stock)
      : 0;

    return res.status(200).json({
      success: true,
      message: "Stock availability checked successfully",
      data: {
        farm_id,
        inventory_item_id,
        inventory_item: balance?.inventory_item ?? null,
        available_stock: availableStock,
        required_quantity: requiredQuantity,
        sufficient_stock: availableStock >= requiredQuantity,
        shortage: Math.max(requiredQuantity - availableStock, 0),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to check stock availability",
    });
  }
});

// Create a stock issue
router.post("/issues", async (req: Request, res: ExpressResponse) => {
  try {
    const movement = await createStockIssue(req.body);

    return res.status(201).json({
      success: true,
      message: "Stock issued successfully",
      data: movement,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to issue stock";

    const isInsufficientStock = message.includes("Insufficient stock");

    return res.status(isInsufficientStock ? 400 : 500).json({
      success: false,
      message,
    });
  }
});

// Create a stock adjustment
router.post("/adjustments", async (req: Request, res: ExpressResponse) => {
  try {
    const adjustment = await createStockAdjustment(req.body);

    return res.status(201).json({
      success: true,
      message: "Stock adjustment created successfully",
      data: adjustment,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to create stock adjustment";

    const isBadRequest =
      message.includes("Insufficient stock") ||
      message.includes("Adjustment") ||
      message.toLowerCase().includes("reason");

    return res.status(isBadRequest ? 400 : 500).json({
      success: false,
      message,
    });
  }
});

export default router;
