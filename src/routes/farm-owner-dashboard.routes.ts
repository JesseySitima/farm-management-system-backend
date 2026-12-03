
import { Router } from "express";

import { authenticateToken } from "../middleware/auth.middleware.js";

import {
  getFarmOwnerDashboardSummary,
  getFarmOperationalStats,
} from "../services/farm-owner-dashboard.service.js";

const router = Router();


// ==========================================
// FARM OWNER DASHBOARD SUMMARY
// GET /api/farm-owner-dashboard/summary
// ==========================================

router.get("/summary", authenticateToken, async (_req, res) => {
  try {
    const summary = await getFarmOwnerDashboardSummary();

    res.status(200).json({
      success: true,
      message: "Farm owner dashboard summary retrieved successfully",
      data: summary,
    });
  } catch (error) {
    console.error("Farm Owner Dashboard Summary Error:", error);

    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve dashboard summary",
    });
  }
});


// ==========================================
// FARM OPERATIONAL STATISTICS
// GET /api/farm-owner-dashboard/farms
// ==========================================

router.get("/farms", authenticateToken, async (_req, res) => {
  try {
    const farms = await getFarmOperationalStats();

    res.status(200).json({
      success: true,
      message: "Farm operational statistics retrieved successfully",
      data: farms,
    });
  } catch (error) {
    console.error("Farm Operational Statistics Error:", error);

    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve farm operational statistics",
    });
  }
});


export default router;
