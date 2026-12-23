
import { Router } from "express";

import {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  assignEmployeeToFarm,
  removeEmployeeFromFarm,
  assignEmployeeToShop,
  removeEmployeeFromShop,
} from "../services/employees.service.js";

import type {
  EmploymentStatus,
  EmployeeStatusFilter,
  CreateEmployeeData,
} from "../services/employees.service.js";

const router = Router();

// ==========================================
// CREATE EMPLOYEE
// ==========================================

router.post("/", async (req, res) => {
  try {
    const employeeData = req.body as CreateEmployeeData;

    const result = await createEmployee(employeeData);

    res.status(201).json({
      success: true,
      message: result.user_account
        ? "Employee and user account created successfully"
        : "Employee created successfully",
      data: result.employee,
      user_account: result.user_account,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to create employee",
    });
  }
});

// ==========================================
// GET EMPLOYEES BY STATUS AND SEARCH
// ==========================================

router.get("/", async (req, res) => {
  try {
    const requestedStatus = req.query.status || "active";
    const search = req.query.search;

    const validStatuses: EmployeeStatusFilter[] = [
      "active",
      "on_leave",
      "suspended",
      "terminated",
      "all",
    ];

    if (
      typeof requestedStatus !== "string" ||
      !validStatuses.includes(
        requestedStatus as EmployeeStatusFilter
      )
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid employee status filter",
      });
      return;
    }

    if (search !== undefined && typeof search !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid employee search parameter",
      });
      return;
    }

    const employees = await getEmployees(
      requestedStatus as EmployeeStatusFilter,
      search
    );

    res.status(200).json({
      success: true,
      message: "Employees retrieved successfully",
      data: employees,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve employees",
    });
  }
});

// ==========================================
// GET EMPLOYEE BY ID
// ==========================================

router.get("/:id", async (req, res) => {
  try {
    const employee = await getEmployeeById(req.params.id);

    res.status(200).json({
      success: true,
      message: "Employee retrieved successfully",
      data: employee,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve employee",
    });
  }
});

// ==========================================
// UPDATE EMPLOYEE
// ==========================================

router.put("/:id", async (req, res) => {
  try {
    const employee = await updateEmployee(
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Employee updated successfully",
      data: employee,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update employee",
    });
  }
});

// ==========================================
// ASSIGN EMPLOYEE TO FARM
// ==========================================

router.post("/:id/farms", async (req, res) => {
  try {
    const { farm_id, assigned_by } = req.body;

    if (!farm_id) {
      res.status(400).json({
        success: false,
        message: "Farm ID is required",
      });
      return;
    }

    const assignment = await assignEmployeeToFarm(
      req.params.id,
      farm_id,
      assigned_by
    );

    res.status(201).json({
      success: true,
      message: "Employee assigned to farm successfully",
      data: assignment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to assign employee to farm",
    });
  }
});

// ==========================================
// REMOVE EMPLOYEE FROM FARM
// ==========================================

router.delete("/:id/farms/:farmId", async (req, res) => {
  try {
    await removeEmployeeFromFarm(
      req.params.id,
      req.params.farmId
    );

    res.status(200).json({
      success: true,
      message: "Employee removed from farm successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to remove employee from farm",
    });
  }
});

// ==========================================
// ASSIGN EMPLOYEE TO SHOP
// ==========================================

router.post("/:id/shops", async (req, res) => {
  try {
    const { shop_id, assigned_by } = req.body;

    if (!shop_id) {
      res.status(400).json({
        success: false,
        message: "Shop ID is required",
      });
      return;
    }

    const assignment = await assignEmployeeToShop(
      req.params.id,
      shop_id,
      assigned_by
    );

    res.status(201).json({
      success: true,
      message: "Employee assigned to shop successfully",
      data: assignment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to assign employee to shop",
    });
  }
});

// ==========================================
// REMOVE EMPLOYEE FROM SHOP
// ==========================================

router.delete("/:id/shops/:shopId", async (req, res) => {
  try {
    await removeEmployeeFromShop(
      req.params.id,
      req.params.shopId
    );

    res.status(200).json({
      success: true,
      message: "Employee removed from shop successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to remove employee from shop",
    });
  }
});

export default router;
