import { Router, Request, Response } from "express";
import {
  createInventoryCategory,
  getInventoryCategories,
  getInventoryCategoryById,
  updateInventoryCategory,
  deleteInventoryCategory,
} from "../services/inventory-categories.service.js";

const router = Router();

// Express 5 route parameter helper
const getParamId = (req: Request): string => {
  const id = req.params.id;

  return Array.isArray(id) ? id[0] : id;
};

// CREATE INVENTORY CATEGORY
router.post("/", async (req: Request, res: Response) => {
  try {
    const category = await createInventoryCategory(req.body);

    return res.status(201).json({
      success: true,
      message: "Inventory category created successfully",
      data: category,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to create inventory category",
    });
  }
});

// GET ALL INVENTORY CATEGORIES
router.get("/", async (_req: Request, res: Response) => {
  try {
    const categories = await getInventoryCategories();

    return res.status(200).json({
      success: true,
      message: "Inventory categories retrieved successfully",
      data: categories,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve inventory categories",
    });
  }
});

// GET INVENTORY CATEGORY BY ID
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = getParamId(req);
    const category = await getInventoryCategoryById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Inventory category not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Inventory category retrieved successfully",
      data: category,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve inventory category",
    });
  }
});

// UPDATE INVENTORY CATEGORY
router.put("/:id", async (req: Request, res: Response) => {
  try {
    const id = getParamId(req);
    const category = await updateInventoryCategory(id, req.body);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Inventory category not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Inventory category updated successfully",
      data: category,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update inventory category",
    });
  }
});

// DELETE INVENTORY CATEGORY
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = getParamId(req);
    const category = await deleteInventoryCategory(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Inventory category not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Inventory category deleted successfully",
      data: category,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to delete inventory category",
    });
  }
});

export default router;