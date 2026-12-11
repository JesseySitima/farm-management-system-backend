
import { Router } from "express";

import {
  createLivestockFlock,
  getLivestockFlocks,
  getLivestockFlockById,
  updateLivestockFlock,
  deleteLivestockFlock,
} from "../services/livestock-flocks.service.js";

const router = Router();

const handleRouteError = (
  res: import("express").Response,
  error: unknown,
  fallbackMessage: string,
) => {
  const message =
    error instanceof Error ? error.message : fallbackMessage;

  let statusCode = 500;

  if (
    message.includes("already exists") ||
    message.includes("already registered")
  ) {
    statusCode = 409;
  } else if (
    message.includes("could not be found") ||
    message.includes("not found")
  ) {
    statusCode = 404;
  } else if (
    message.includes("must") ||
    message.includes("cannot") ||
    message.includes("inactive") ||
    message.includes("not configured") ||
    message.includes("not valid")
  ) {
    statusCode = 400;
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

// CREATE ANIMAL GROUP
router.post("/", async (req, res) => {
  try {
    const group = await createLivestockFlock(req.body);

    return res.status(201).json({
      success: true,
      message: "Animal group registered successfully.",
      data: group,
    });
  } catch (error) {
    return handleRouteError(
      res,
      error,
      "Failed to register animal group.",
    );
  }
});

// GET ALL ANIMAL GROUPS
router.get("/", async (_req, res) => {
  try {
    const groups = await getLivestockFlocks();

    return res.status(200).json({
      success: true,
      message: "Animal groups retrieved successfully.",
      data: groups,
    });
  } catch (error) {
    return handleRouteError(
      res,
      error,
      "Failed to retrieve animal groups.",
    );
  }
});

// GET ANIMAL GROUP BY ID
router.get("/:id", async (req, res) => {
  try {
    const group = await getLivestockFlockById(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Animal group retrieved successfully.",
      data: group,
    });
  } catch (error) {
    return handleRouteError(
      res,
      error,
      "Failed to retrieve animal group.",
    );
  }
});

// UPDATE ANIMAL GROUP
router.put("/:id", async (req, res) => {
  try {
    const group = await updateLivestockFlock(
      req.params.id,
      req.body,
    );

    return res.status(200).json({
      success: true,
      message: "Animal group updated successfully.",
      data: group,
    });
  } catch (error) {
    return handleRouteError(
      res,
      error,
      "Failed to update animal group.",
    );
  }
});

// DELETE ANIMAL GROUP
router.delete("/:id", async (req, res) => {
  try {
    await deleteLivestockFlock(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Animal group deleted successfully.",
    });
  } catch (error) {
    return handleRouteError(
      res,
      error,
      "Failed to delete animal group.",
    );
  }
});

export default router;
