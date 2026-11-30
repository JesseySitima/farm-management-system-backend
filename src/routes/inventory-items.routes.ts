
import { Router, Request, Response } from "express";

import {
  createInventoryItem,
  getInventoryItems,
  getInventoryItemById,
  updateInventoryItem,
  deleteInventoryItem,
} from "../services/inventory-items.service.js";

const router = Router();

// EXTRACT AND VALIDATE ROUTE PARAMETER
const getParamId = (req: Request): string => {
  const id = req.params.id;

  if (typeof id !== "string") {
    throw new Error("Invalid inventory item ID");
  }

  return id;
};

// CREATE INVENTORY ITEM
router.post("/", async (req: Request, res: Response) => {
  try {
    const item = await createInventoryItem(req.body);

    return res.status(201).json({
      success: true,
      message: "Inventory item created successfully",
      data: item,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to create inventory item",
    });
  }
});

// GET ALL INVENTORY ITEMS
router.get("/", async (_req: Request, res: Response) => {
  try {
    const items = await getInventoryItems();

    return res.status(200).json({
      success: true,
      message: "Inventory items retrieved successfully",
      data: items,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve inventory items",
    });
  }
});

// GET INVENTORY ITEM BY ID
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = getParamId(req);

    const item = await getInventoryItemById(id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Inventory item not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Inventory item retrieved successfully",
      data: item,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve inventory item",
    });
  }
});

// UPDATE INVENTORY ITEM
router.put("/:id", async (req: Request, res: Response) => {
  try {
    const id = getParamId(req);

    const item = await updateInventoryItem(id, req.body);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Inventory item not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Inventory item updated successfully",
      data: item,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update inventory item",
    });
  }
});

// DELETE INVENTORY ITEM
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = getParamId(req);

    const deletedItem = await deleteInventoryItem(id);

    if (!deletedItem) {
      return res.status(404).json({
        success: false,
        message: "Inventory item not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Inventory item deleted successfully",
      data: deletedItem,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to delete inventory item",
    });
  }
});

export default router;
