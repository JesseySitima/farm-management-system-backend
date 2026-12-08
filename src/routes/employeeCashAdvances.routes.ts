
import { Router, type Request, type Response } from "express";

import { authenticateToken } from "../middleware/auth.middleware.js";

import {
  createEmployeeCashAdvance,
  getEmployeeCashAdvances,
  getEmployeeCashAdvanceById,
  updateEmployeeCashAdvance,
  deleteEmployeeCashAdvance,
  getEmployeeCashAdvanceSummary,
  type EmployeeCashAdvanceCategory,
} from "../services/employeeCashAdvances.service.js";

const router = Router();

const validCategories: EmployeeCashAdvanceCategory[] = [
  "cash_advance",
  "farm_products",
  "damaged_products",
  "other",
];

const validPaymentStatuses = [
  "unpaid",
  "partially_paid",
  "paid",
] as const;

type PaymentStatus = (typeof validPaymentStatuses)[number];

// CREATE EMPLOYEE CASH ADVANCE
router.post(
  "/",
  authenticateToken,
  async (req: Request, res: Response) => {
    try {
      const {
        employee_id,
        amount,
        category,
        reason,
        advance_date,
      } = req.body;

      if (!employee_id || amount === undefined || amount === null || !category) {
        return res.status(400).json({
          success: false,
          message: "Employee, amount and category are required",
        });
      }

      if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
        return res.status(400).json({
          success: false,
          message: "Amount must be a number greater than zero",
        });
      }

      if (!validCategories.includes(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid employee cash advance category",
        });
      }

      const createdBy = res.locals.authenticatedUser?.id;

      if (!createdBy) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const advance = await createEmployeeCashAdvance(
        {
          employee_id,
          amount: Number(amount),
          category,
          reason,
          advance_date,
        },
        createdBy
      );

      return res.status(201).json({
        success: true,
        message: "Employee cash advance recorded successfully",
        data: advance,
      });
    } catch (error: unknown) {
      console.error("Create employee cash advance error:", error);

      return res.status(500).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to record employee cash advance",
      });
    }
  }
);

// GET ALL EMPLOYEE CASH ADVANCES
router.get("/", async (req: Request, res: Response) => {
  try {
    const employee_id =
      typeof req.query.employee_id === "string"
        ? req.query.employee_id
        : undefined;

    const category =
      typeof req.query.category === "string"
        ? req.query.category
        : undefined;

    const payment_status =
      typeof req.query.payment_status === "string"
        ? req.query.payment_status
        : undefined;

    if (
      category &&
      !validCategories.includes(category as EmployeeCashAdvanceCategory)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee cash advance category",
      });
    }

    if (
      payment_status &&
      !validPaymentStatuses.includes(payment_status as PaymentStatus)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status",
      });
    }

    const advances = await getEmployeeCashAdvances({
      employee_id,
      category: category as EmployeeCashAdvanceCategory | undefined,
    });

    const filteredAdvances = payment_status
      ? advances.filter(
          (advance) => advance.payment_status === payment_status
        )
      : advances;

    return res.status(200).json({
      success: true,
      message: "Employee cash advances retrieved successfully",
      data: filteredAdvances,
    });
  } catch (error: unknown) {
    console.error("Get employee cash advances error:", error);

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve employee cash advances",
    });
  }
});

// GET EMPLOYEE CASH ADVANCE SUMMARY
router.get("/summary", async (_req: Request, res: Response) => {
  try {
    const summary = await getEmployeeCashAdvanceSummary();

    return res.status(200).json({
      success: true,
      message: "Employee cash advance summary retrieved successfully",
      data: summary,
    });
  } catch (error: unknown) {
    console.error("Get employee cash advance summary error:", error);

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve summary",
    });
  }
});

// GET SINGLE EMPLOYEE CASH ADVANCE
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);

    const advance = await getEmployeeCashAdvanceById(id);

    return res.status(200).json({
      success: true,
      message: "Employee cash advance retrieved successfully",
      data: advance,
    });
  } catch (error: unknown) {
    console.error("Get employee cash advance error:", error);

    return res.status(404).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Employee cash advance not found",
    });
  }
});

// UPDATE EMPLOYEE CASH ADVANCE / RECORD PAYMENT
router.put("/:id", async (req: Request, res: Response) => {
  try {
    const {
      amount,
      amount_paid,
      category,
      reason,
      advance_date,
    } = req.body;

    if (
      amount !== undefined &&
      (!Number.isFinite(Number(amount)) || Number(amount) <= 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Amount must be a number greater than zero",
      });
    }

    if (
      amount_paid !== undefined &&
      (!Number.isFinite(Number(amount_paid)) || Number(amount_paid) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Amount paid must be a valid number greater than or equal to zero",
      });
    }

    if (
      category !== undefined &&
      !validCategories.includes(category)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee cash advance category",
      });
    }

    const id = String(req.params.id);

    // Fetch the existing record to validate the outstanding amount.
    const existingAdvance = await getEmployeeCashAdvanceById(id);

    const updatedAmount =
      amount !== undefined ? Number(amount) : Number(existingAdvance.amount);

    const updatedAmountPaid =
      amount_paid !== undefined
        ? Number(amount_paid)
        : Number(existingAdvance.amount_paid);

    if (updatedAmountPaid > updatedAmount) {
      return res.status(400).json({
        success: false,
        message: "Amount paid cannot exceed the total advance amount",
      });
    }

    const advance = await updateEmployeeCashAdvance(id, {
      amount: amount !== undefined ? Number(amount) : undefined,
      amount_paid:
        amount_paid !== undefined ? Number(amount_paid) : undefined,
      category,
      reason,
      advance_date,
    });

    return res.status(200).json({
      success: true,
      message: "Employee cash advance updated successfully",
      data: advance,
    });
  } catch (error: unknown) {
    console.error("Update employee cash advance error:", error);

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update employee cash advance",
    });
  }
});

// DELETE EMPLOYEE CASH ADVANCE
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);

    await deleteEmployeeCashAdvance(id);

    return res.status(200).json({
      success: true,
      message: "Employee cash advance deleted successfully",
    });
  } catch (error: unknown) {
    console.error("Delete employee cash advance error:", error);

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to delete employee cash advance",
    });
  }
});

export default router;
