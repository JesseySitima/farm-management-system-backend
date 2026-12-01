import { Router } from "express";
import {
  createShop,
  getShops,
  getShopById,
  updateShop,
  deactivateShop,
} from "../services/shops.service.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

// GET ALL SHOPS
router.get("/", authenticateToken, async (_req, res) => {
  try {
    const shops = await getShops();

    res.status(200).json({
      success: true,
      data: shops,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to retrieve shops",
    });
  }
});

// GET SHOP BY ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const shop = await getShopById(req.params.id as string);

    res.status(200).json({
      success: true,
      data: shop,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error instanceof Error ? error.message : "Shop not found",
    });
  }
});

// CREATE SHOP
router.post("/", authenticateToken, async (req, res) => {
  try {
    const shop = await createShop(req.body);

    res.status(201).json({
      success: true,
      message: "Shop created successfully",
      data: shop,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to create shop",
    });
  }
});

// UPDATE SHOP
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const shop = await updateShop(req.params.id as string, req.body);

    res.status(200).json({
      success: true,
      message: "Shop updated successfully",
      data: shop,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to update shop",
    });
  }
});

// DEACTIVATE SHOP
router.patch("/:id/deactivate", authenticateToken, async (req, res) => {
  try {
    const shop = await deactivateShop(req.params.id as string);

    res.status(200).json({
      success: true,
      message: "Shop deactivated successfully",
      data: shop,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to deactivate shop",
    });
  }
});

export default router;