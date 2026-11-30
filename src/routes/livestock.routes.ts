
import { Router } from "express";

import {
  createLivestock,
  getLivestock,
  getLivestockById,
  updateLivestock,
  deleteLivestock,
} from "../services/livestock.service.js";

const router = Router();

// REGISTER LIVESTOCK
router.post("/", async (req, res) => {
  try {
    const livestock = await createLivestock(req.body);

    res.status(201).json({
      success: true,
      message: "Livestock registered successfully",
      data: livestock,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Failed to register livestock",
    });
  }
});

// GET ALL LIVESTOCK
router.get("/", async (_req, res) => {
  try {
    const livestock = await getLivestock();

    res.status(200).json({
      success: true,
      message: "Livestock retrieved successfully",
      data: livestock,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Failed to retrieve livestock",
    });
  }
});

// GET LIVESTOCK BY ID
router.get("/:id", async (req, res) => {
  try {
    const livestock = await getLivestockById(req.params.id);

    res.status(200).json({
      success: true,
      message: "Livestock retrieved successfully",
      data: livestock,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Failed to retrieve livestock",
    });
  }
});

// UPDATE LIVESTOCK
router.put("/:id", async (req, res) => {
  try {
    const livestock = await updateLivestock(
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Livestock updated successfully",
      data: livestock,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Failed to update livestock",
    });
  }
});

// DELETE LIVESTOCK
router.delete("/:id", async (req, res) => {
  try {
    await deleteLivestock(req.params.id);

    res.status(200).json({
      success: true,
      message: "Livestock deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Failed to delete livestock",
    });
  }
});

export default router;
