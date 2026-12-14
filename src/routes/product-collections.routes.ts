
import { Router } from "express";
import {
  createProductCollection,
  getProductCollections,
  type CreateProductCollectionData,
} from "../services/product-collections.service.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

// Get all product collections
router.get("/", authenticateToken, async (_req, res) => {
  try {
    const collections = await getProductCollections();

    res.status(200).json({
      success: true,
      data: collections,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to fetch product collections",
    });
  }
});

// Create product collection
router.post("/", authenticateToken, async (req, res) => {
  try {
    const collectionData: CreateProductCollectionData = req.body;

    const collection = await createProductCollection(collectionData);

    res.status(201).json({
      success: true,
      message: "Product collection recorded successfully",
      data: collection,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to record product collection";

    res.status(400).json({
      success: false,
      message,
    });
  }
});

export default router;
