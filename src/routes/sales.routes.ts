
import { Router } from "express";
import {
  createSale,
  getSales,
  getSaleById,
} from "../services/sales.service.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

// GET ALL SALES
router.get("/", authenticateToken, async (_req, res) => {
  try {
    const sales = await getSales();

    res.status(200).json({
      success: true,
      data: sales,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve sales",
    });
  }
});

// GET SALE BY ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const saleId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    const sale = await getSaleById(saleId);

    res.status(200).json({
      success: true,
      data: sale,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Sale not found",
    });
  }
});

// CREATE SALE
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

    const sale = await createSale(req.body, userId);

    res.status(201).json({
      success: true,
      message: "Sale completed successfully",
      data: sale,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to process sale",
    });
  }
});

export default router;
