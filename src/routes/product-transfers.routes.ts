import { Router } from "express";
import {
  createProductTransfer,
  getProductTransfers,
  getProductTransferById,
  dispatchProductTransfer,
  receiveProductTransfer,
} from "../services/product-transfers.service.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

// GET ALL PRODUCT TRANSFERS
router.get("/", authenticateToken, async (_req, res) => {
  try {
    const transfers = await getProductTransfers();

    res.status(200).json({
      success: true,
      data: transfers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve product transfers",
    });
  }
});

// GET PRODUCT TRANSFER BY ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const transferId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    const transfer = await getProductTransferById(transferId);

    res.status(200).json({
      success: true,
      data: transfer,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message:
        error instanceof Error ? error.message : "Product transfer not found",
    });
  }
});

// CREATE PRODUCT TRANSFER
router.post("/", authenticateToken, async (req, res) => {
  try {
   const userId = res.locals.authenticatedUser?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authenticated user not found",
      });
      return;
    }

    const transfer = await createProductTransfer(req.body, userId);

    res.status(201).json({
      success: true,
      message: "Product transfer created successfully",
      data: transfer,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to create product transfer",
    });
  }
});

// DISPATCH PRODUCT TRANSFER
router.post("/:id/dispatch", authenticateToken, async (req, res) => {
  try {
    const transferId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;
      
const userId = res.locals.authenticatedUser?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authenticated user not found",
      });
      return;
    }

    const transfer = await dispatchProductTransfer(transferId, userId);

    res.status(200).json({
      success: true,
      message: "Product transfer dispatched successfully",
      data: transfer,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to dispatch product transfer",
    });
  }
});

// RECEIVE PRODUCT TRANSFER
router.post("/:id/receive", authenticateToken, async (req, res) => {
  try {
    const transferId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    const userId = res.locals.authenticatedUser?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authenticated user not found",
      });
      return;
    }

    const { items } = req.body;

    const transfer = await receiveProductTransfer(
      transferId,
      userId,
      items
    );

    res.status(200).json({
      success: true,
      message: "Product transfer received successfully",
      data: transfer,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to receive product transfer",
    });
  }
});

export default router;
