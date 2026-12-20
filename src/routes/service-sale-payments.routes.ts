
import { Router } from "express";
import { authenticateToken } from "../middleware/auth.middleware.js";

import {
  recordServicePayment,
  getServiceSalePayments,
  getServicePaymentById,
} from "../services/service-sale-payments.service.js";

const router = Router();

// RECORD PAYMENT
router.post("/", authenticateToken, async (req, res) => {
  try {
    const authenticatedUser = res.locals.authenticatedUser;

    const payment = await recordServicePayment({
      ...req.body,
      received_by: authenticatedUser.id,
    });

    return res.status(201).json({
      success: true,
      message: "Payment recorded successfully.",
      data: payment,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to record payment.",
    });
  }
});

// GET PAYMENTS FOR A SERVICE SALE
router.get("/sale/:serviceSaleId", authenticateToken, async (req, res) => {
  try {
    const serviceSaleId = String(req.params.serviceSaleId);

    const payments = await getServiceSalePayments(serviceSaleId);

    return res.status(200).json({
      success: true,
      data: payments,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch payments.",
    });
  }
});

// GET PAYMENT BY ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const id = String(req.params.id);

    const payment = await getServicePaymentById(id);

    return res.status(200).json({
      success: true,
      data: payment,
    });
  } catch (error: any) {
    return res.status(404).json({
      success: false,
      message: error.message || "Payment not found.",
    });
  }
});

export default router;
