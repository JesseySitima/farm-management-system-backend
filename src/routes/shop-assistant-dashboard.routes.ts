
import { Router } from "express";
import { authenticateToken } from "../middleware/auth.middleware.js";

import {
  getShopAssistantDashboard,
  ShopAssistantDashboardError,
} from "../services/shop-assistant-dashboard.service.js";

const router = Router();

// GET SHOP ASSISTANT DASHBOARD
router.get("/", authenticateToken, async (_req, res) => {
  try {
    const userId = res.locals.authenticatedUser?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        code: "UNAUTHENTICATED",
        message: "Your session could not be verified. Please log in again.",
      });
      return;
    }

    const dashboard = await getShopAssistantDashboard(userId);

    res.status(200).json({
      success: true,
      message: "Dashboard retrieved successfully.",
      data: dashboard,
    });
  } catch (error) {
    if (error instanceof ShopAssistantDashboardError) {
      // Expected application errors
      res.status(error.statusCode).json({
        success: false,
        code: error.code,
        message: error.message,
      });
      return;
    }

    // Unexpected errors
    console.error("SHOP ASSISTANT DASHBOARD ERROR:", error);

    res.status(500).json({
      success: false,
      code: "INTERNAL_SERVER_ERROR",
      message:
        "Something went wrong while loading your dashboard. Please try again.",
    });
  }
});

export default router;
