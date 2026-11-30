
import { Router } from "express";

import {
  createLivestockFlock,
  getLivestockFlocks,
  getLivestockFlockById,
  updateLivestockFlock,
  deleteLivestockFlock,
} from "../services/livestock-flocks.service.js";

const router = Router();

// CREATE LIVESTOCK FLOCK
router.post("/", async (req, res) => {
  try {
    const flock = await createLivestockFlock(req.body);

    res.status(201).json({
      success: true,
      message: "Livestock flock registered successfully",
      data: flock,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Failed to register livestock flock",
    });
  }
});

// GET ALL LIVESTOCK FLOCKS
router.get("/", async (_req, res) => {
  try {
    const flocks = await getLivestockFlocks();

    res.status(200).json({
      success: true,
      message: "Livestock flocks retrieved successfully",
      data: flocks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Failed to retrieve livestock flocks",
    });
  }
});

// GET LIVESTOCK FLOCK BY ID
router.get("/:id", async (req, res) => {
  try {
    const flock = await getLivestockFlockById(req.params.id);

    res.status(200).json({
      success: true,
      message: "Livestock flock retrieved successfully",
      data: flock,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Failed to retrieve livestock flock",
    });
  }
});

// UPDATE LIVESTOCK FLOCK
router.put("/:id", async (req, res) => {
  try {
    const flock = await updateLivestockFlock(
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Livestock flock updated successfully",
      data: flock,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Failed to update livestock flock",
    });
  }
});

// DELETE LIVESTOCK FLOCK
router.delete("/:id", async (req, res) => {
  try {
    await deleteLivestockFlock(req.params.id);

    res.status(200).json({
      success: true,
      message: "Livestock flock deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Failed to delete livestock flock",
    });
  }
});

export default router;
