
import { Router } from "express";

import {
  createProductCollection,
  getProductCollections,
  type CreateProductCollectionData,
} from "../services/product-collections.service.js";

import {
  authenticateToken,
  type AuthenticatedRequestUser,
} from "../middleware/auth.middleware.js";

const router = Router();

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

router.post("/", authenticateToken, async (req, res) => {
  try {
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

    // Retrieve the authenticated user from the verified JWT.
    const authenticatedUser = res.locals.authenticatedUser as
      | AuthenticatedRequestUser
      | undefined;

    if (!authenticatedUser?.id) {
      res.status(401).json({
        success: false,
        message: "Authenticated user could not be identified",
      });
      return;
    }

    const collectionData: CreateProductCollectionData = req.body;

    // The recording user ID is supplied by the backend,
    // never trusted from the frontend request body.
    const collection = await createProductCollection(
      collectionData,
      authenticatedUser.id
    );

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
