import { Router } from "express";
import {
  assignShopUser,
  getShopUsers,
  getUsersByShop,
  getShopByUser,
  removeShopUser,
} from "../services/shop-users.service.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

// GET ALL SHOP ASSIGNMENTS
router.get("/", authenticateToken, async (_req, res) => {
  try {
    const assignments = await getShopUsers();

    res.status(200).json({
      success: true,
      data: assignments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to retrieve assignments",
    });
  }
});

// GET USERS ASSIGNED TO A SHOP
router.get("/shop/:shopId", authenticateToken, async (req, res) => {
  try {
    const assignments = await getUsersByShop(req.params.shopId as string);

    res.status(200).json({
      success: true,
      data: assignments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to retrieve shop users",
    });
  }
});

// GET SHOP ASSIGNED TO A USER
router.get("/user/:userId", authenticateToken, async (req, res) => {
  try {
    const assignment = await getShopByUser(req.params.userId as string);

    res.status(200).json({
      success: true,
      data: assignment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to retrieve user's shop",
    });
  }
});

// ASSIGN USER TO SHOP
router.post("/", authenticateToken, async (req, res) => {
  try {
    const { shop_id, user_id } = req.body;

    if (!shop_id || !user_id) {
      res.status(400).json({
        success: false,
        message: "shop_id and user_id are required",
      });
      return;
    }

    const assigned_by = req.user?.id;

    const assignment = await assignShopUser({
      shop_id,
      user_id,
      assigned_by,
    });

    res.status(201).json({
      success: true,
      message: "User assigned to shop successfully",
      data: assignment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to assign user",
    });
  }
});

// REMOVE USER FROM SHOP
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    await removeShopUser(req.params.id as string);

    res.status(200).json({
      success: true,
      message: "User removed from shop successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to remove user",
    });
  }
});

export default router;