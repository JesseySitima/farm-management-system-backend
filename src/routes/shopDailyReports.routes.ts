
import { Router } from "express";
import { authenticateToken } from "../middleware/auth.middleware.js";

import {
  previewShopDailyReport,
  submitCompleteShopDailyReport,
  getShopDailyReports,
  getShopDailyReportById,
  getAssignedShopId,
  assertShopReportAccess,
  assertDailyReportAccess,
} from "../services/shopDailyReports.service.js";

const router = Router();

const REPORT_WRITER_ROLES = ["Sales Officer", "Shop Assistant"];

const isReportWriter = (roleName: string) =>
  REPORT_WRITER_ROLES.includes(roleName);

// PREVIEW DAILY REPORT
router.post("/preview", authenticateToken, async (req, res) => {
  try {
    const user = res.locals.authenticatedUser;

    if (!user?.id) {
      res.status(401).json({
        success: false,
        message: "Authenticated user not found",
      });
      return;
    }

    if (!isReportWriter(user.role_name)) {
      res.status(403).json({
        success: false,
        message: "Only Shop Assistants and Sales Officers can prepare daily reports",
      });
      return;
    }

    const { shop_id, report_date } = req.body;

    if (!shop_id) {
      res.status(400).json({
        success: false,
        message: "Shop ID is required",
      });
      return;
    }

    await assertShopReportAccess(
      user.id,
      user.role_name,
      shop_id,
      "write"
    );

    const report = await previewShopDailyReport({
      shop_id,
      report_date,
    });

    res.status(200).json({
      success: true,
      message: "Daily report preview generated successfully",
      data: report,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to generate daily report preview";

    const status =
      message.includes("not assigned") ||
      message.includes("do not have access") ||
      message.includes("not authorized")
        ? 403
        : 400;

    res.status(status).json({
      success: false,
      message,
    });
  }
});

// SUBMIT COMPLETE DAILY REPORT
router.post("/submit", authenticateToken, async (req, res) => {
  try {
    const user = res.locals.authenticatedUser;

    if (!user?.id) {
      res.status(401).json({
        success: false,
        message: "Authenticated user not found",
      });
      return;
    }

    if (!isReportWriter(user.role_name)) {
      res.status(403).json({
        success: false,
        message: "Only Shop Assistants and Sales Officers can submit daily reports",
      });
      return;
    }

    const {
      shop_id,
      report_date,
      items,
      expenses,
      actual_cash_counted,
      cash_handed_over,
      notes,
    } = req.body;

    if (!shop_id) {
      res.status(400).json({
        success: false,
        message: "Shop ID is required",
      });
      return;
    }

    if (
      actual_cash_counted === undefined ||
      actual_cash_counted === null ||
      !Number.isFinite(Number(actual_cash_counted)) ||
      Number(actual_cash_counted) < 0
    ) {
      res.status(400).json({
        success: false,
        message: "A valid actual cash count is required",
      });
      return;
    }

    if (
      cash_handed_over !== undefined &&
      cash_handed_over !== null &&
      (
        !Number.isFinite(Number(cash_handed_over)) ||
        Number(cash_handed_over) < 0
      )
    ) {
      res.status(400).json({
        success: false,
        message: "Cash handed over must be a valid non-negative number",
      });
      return;
    }

    if (!Array.isArray(items)) {
      res.status(400).json({
        success: false,
        message: "Stock count items must be provided as an array",
      });
      return;
    }

    if (!Array.isArray(expenses)) {
      res.status(400).json({
        success: false,
        message: "Expenses must be provided as an array",
      });
      return;
    }

    await assertShopReportAccess(
      user.id,
      user.role_name,
      shop_id,
      "write"
    );

    const report = await submitCompleteShopDailyReport(
      {
        shop_id,
        report_date,
        items,
        expenses,
        actual_cash_counted: Number(actual_cash_counted),
        cash_handed_over:
          cash_handed_over === undefined ||
          cash_handed_over === null
            ? null
            : Number(cash_handed_over),
        notes,
      },
      user.id
    );

    res.status(201).json({
      success: true,
      message: "Daily report submitted successfully",
      data: report,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to submit daily report";

    const status =
      message.includes("not assigned") ||
      message.includes("do not have access") ||
      message.includes("not authorized")
        ? 403
        : message.includes("already been submitted")
          ? 409
          : 400;

    res.status(status).json({
      success: false,
      message,
    });
  }
});

// GET ALL SUBMITTED DAILY REPORTS
router.get("/", authenticateToken, async (req, res) => {
  try {
    const user = res.locals.authenticatedUser;

    if (!user?.id) {
      res.status(401).json({
        success: false,
        message: "Authenticated user not found",
      });
      return;
    }

    if (
      user.role_name !== "Farm Owner" &&
      !isReportWriter(user.role_name)
    ) {
      res.status(403).json({
        success: false,
        message: "You are not authorized to view daily reports",
      });
      return;
    }

    const requestedShopId =
      typeof req.query.shop_id === "string"
        ? req.query.shop_id
        : undefined;

    const reportDate =
      typeof req.query.report_date === "string"
        ? req.query.report_date
        : undefined;

    // Shop Assistants and Sales Officers are always restricted
    // to their assigned shop. The query parameter cannot override this.
    if (isReportWriter(user.role_name)) {
      const assignedShopId = await getAssignedShopId(user.id);

      if (
        requestedShopId &&
        requestedShopId !== assignedShopId
      ) {
        res.status(403).json({
          success: false,
          message: "You do not have access to this shop",
        });
        return;
      }

      const reports = await getShopDailyReports({
        shop_id: assignedShopId,
        report_date: reportDate,
      });

      res.status(200).json({
        success: true,
        data: reports,
      });

      return;
    }

    // Farm Owners can view reports from all shops,
    // or filter by a particular shop.
    const reports = await getShopDailyReports({
      shop_id: requestedShopId,
      report_date: reportDate,
    });

    res.status(200).json({
      success: true,
      data: reports,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to retrieve daily reports";

    const status =
      message.includes("not assigned") ||
      message.includes("do not have access") ||
      message.includes("not authorized")
        ? 403
        : 500;

    res.status(status).json({
      success: false,
      message,
    });
  }
});

// GET SUBMITTED DAILY REPORT BY ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const user = res.locals.authenticatedUser;
    const reportId = req.params.id as string;

    if (!user?.id) {
      res.status(401).json({
        success: false,
        message: "Authenticated user not found",
      });
      return;
    }

    if (
      user.role_name !== "Farm Owner" &&
      !isReportWriter(user.role_name)
    ) {
      res.status(403).json({
        success: false,
        message: "You are not authorized to view daily reports",
      });
      return;
    }

    // This verifies the report exists, is submitted,
    // and belongs to the user's assigned shop where applicable.
    await assertDailyReportAccess(
      user.id,
      user.role_name,
      reportId,
      "read"
    );

    const report = await getShopDailyReportById(reportId);

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Daily report not found";

    const status =
      message.includes("not assigned") ||
      message.includes("do not have access") ||
      message.includes("not authorized")
        ? 403
        : message.includes("not found")
          ? 404
          : 500;

    res.status(status).json({
      success: false,
      message,
    });
  }
});

export default router;
