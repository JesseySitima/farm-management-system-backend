
import { Router } from "express";

import {
  createFarm,
  getFarms,
  getFarmById,
  updateFarm,
  deleteFarm,
  activateFarm,
} from "../services/farms.service.js";

import type { FarmStatus } from "../services/farms.service.js";

const router = Router();

// CREATE FARM
router.post("/", async (req, res) => {
  try {
    const farm = await createFarm(req.body);

    res.status(201).json({
      success: true,
      message: "Farm created successfully",
      data: farm,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Failed to create farm",
    });
  }
});

// GET FARMS BY STATUS
router.get("/", async (req, res) => {
  try {
    const requestedStatus = req.query.status || "active";

    const validStatuses: FarmStatus[] = [
      "active",
      "inactive",
      "all",
    ];

    if (
      typeof requestedStatus !== "string" ||
      !validStatuses.includes(requestedStatus as FarmStatus)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid farm status filter",
      });
      return;
    }

    const farms = await getFarms(requestedStatus as FarmStatus);

    res.status(200).json({
      success: true,
      message: "Farms retrieved successfully",
      data: farms,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Failed to retrieve farms",
    });
  }
});

// REACTIVATE FARM
router.patch("/:id/reactivate", async (req, res) => {
  try {
    const farm = await activateFarm(req.params.id);

    res.status(200).json({
      success: true,
      message: "Farm reactivated successfully",
      data: farm,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Failed to reactivate farm",
    });
  }
});

// GET FARM BY ID
router.get("/:id", async (req, res) => {
  try {
    const farm = await getFarmById(req.params.id);

    res.status(200).json({
      success: true,
      message: "Farm retrieved successfully",
      data: farm,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Failed to retrieve farm",
    });
  }
});

// UPDATE FARM
router.put("/:id", async (req, res) => {
  try {
    const farm = await updateFarm(req.params.id, req.body);

    res.status(200).json({
      success: true,
      message: "Farm updated successfully",
      data: farm,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Failed to update farm",
    });
  }
});

// DEACTIVATE FARM
router.delete("/:id", async (req, res) => {
  try {
    const farm = await deleteFarm(req.params.id);

    res.status(200).json({
      success: true,
      message: "Farm deactivated successfully",
      data: farm,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Failed to deactivate farm",
    });
  }
});

export default router;
