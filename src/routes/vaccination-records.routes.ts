import { Router } from "express";
import {
  createVaccinationRecord,
  getVaccinationRecords,
} from "../services/vaccination-records.services";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

// GET all vaccination records
router.get("/", authenticateToken, async (_req, res) => {
  try {
    const records = await getVaccinationRecords();

    res.status(200).json({
      success: true,
      data: records,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve vaccination records",
    });
  }
});

// CREATE vaccination record
router.post("/", authenticateToken, async (req, res) => {
  try {
    const record = await createVaccinationRecord(req.body);

    res.status(201).json({
      success: true,
      message: "Vaccination recorded successfully",
      data: record,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to record vaccination";

    res.status(400).json({
      success: false,
      message,
    });
  }
});

export default router;