
import { Router } from "express";
import {
  createProductCollection,
  getProductCollections,
  type CreateProductCollectionData,
} from "../services/product-collections.service.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

// ======================================================
// GET ALL PRODUCT COLLECTIONS
// ======================================================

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

// ======================================================
// CREATE PRODUCT COLLECTION
// Supports optional automatic packaging tray deduction
// ======================================================

router.post("/", authenticateToken, async (req, res) => {
  try {
    // Validate request body
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid request body",
      });
      return;
    }

    // Extract collection data, including optional packaging fields
    const collectionData: CreateProductCollectionData = req.body;

    // Record collection and optionally deduct packaging stock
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
