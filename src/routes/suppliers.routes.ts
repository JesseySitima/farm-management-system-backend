import { Router, Request, Response } from "express";
import {
  createSupplier,
  getSuppliers,
  getSupplierById,
  updateSupplier,
  deleteSupplier,
} from "../services/suppliers.service.js";

const router = Router();

// Helper for Express 5 route parameters
const getParamId = (req: Request): string => {
  const id = req.params.id;

  return Array.isArray(id) ? id[0] : id;
};

// CREATE SUPPLIER
router.post("/", async (req: Request, res: Response) => {
  try {
    const supplier = await createSupplier(req.body);

    return res.status(201).json({
      success: true,
      message: "Supplier created successfully",
      data: supplier,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to create supplier",
    });
  }
});

// GET ALL SUPPLIERS
router.get("/", async (_req: Request, res: Response) => {
  try {
    const suppliers = await getSuppliers();

    return res.status(200).json({
      success: true,
      message: "Suppliers retrieved successfully",
      data: suppliers,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve suppliers",
    });
  }
});

// GET SUPPLIER BY ID
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = getParamId(req);
    const supplier = await getSupplierById(id);

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Supplier retrieved successfully",
      data: supplier,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve supplier",
    });
  }
});

// UPDATE SUPPLIER
router.put("/:id", async (req: Request, res: Response) => {
  try {
    const id = getParamId(req);
    const supplier = await updateSupplier(id, req.body);

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Supplier updated successfully",
      data: supplier,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update supplier",
    });
  }
});

// DELETE SUPPLIER
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = getParamId(req);
    const supplier = await deleteSupplier(id);

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Supplier deleted successfully",
      data: supplier,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to delete supplier",
    });
  }
});

export default router;