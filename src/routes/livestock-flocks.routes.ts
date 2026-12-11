
import { Router } from "express";

import {
  createLivestockFlock,
  getLivestockFlocks,
  getLivestockFlockById,
  updateLivestockFlock,
  deleteLivestockFlock,
  recordLivestockMovement,
  getLivestockMovementHistory,
} from "../services/livestock-flocks.service.js";

import type {
  RecordLivestockMovementData,
} from "../services/livestock-flocks.service.js";

import type { Response } from "express";
import type { AuthenticatedRequestUser } from "../middleware/auth.middleware.js";

const router = Router();

const handleRouteError = (
  res: Response,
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
    message.includes("not valid") ||
    message.includes("Insufficient") ||
    message.includes("Invalid") ||
    message.includes("not allowed")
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

// GET MOVEMENT HISTORY
router.get("/:id/movements", async (req, res) => {
  try {
    const history = await getLivestockMovementHistory(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Animal group movement history retrieved successfully.",
      data: history,
    });
  } catch (error) {
    return handleRouteError(
      res,
      error,
      "Failed to retrieve movement history.",
    );
  }
});

// RECORD STOCK MOVEMENT
router.post("/:id/movements", async (req, res) => {
  try {
    const authenticatedUser =
      res.locals.authenticatedUser as AuthenticatedRequestUser | undefined;

    if (!authenticatedUser?.id) {
      return res.status(401).json({
        success: false,
        message: "Authentication is required to record a movement.",
      });
    }

    const movementData: RecordLivestockMovementData = {
      livestock_flock_id: req.params.id,
      movement_type: req.body.movement_type,
      male_quantity: req.body.male_quantity,
      female_quantity: req.body.female_quantity,
      reason: req.body.reason,
      reference_number: req.body.reference_number,
      adjustment_direction: req.body.adjustment_direction,
    };

    const result = await recordLivestockMovement(
      movementData,
      authenticatedUser.id,
    );

    return res.status(201).json({
      success: true,
      message: "Animal movement recorded successfully.",
      data: result,
    });
  } catch (error) {
    return handleRouteError(
      res,
      error,
      "Failed to record animal movement.",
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
