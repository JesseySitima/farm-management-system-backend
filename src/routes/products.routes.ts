import { Router, Request, Response } from "express";
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from "../services/products.service.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

// Express 5 route parameter helper
const getParamId = (req: Request): string => {
  const id = req.params.id;

  return Array.isArray(id) ? id[0] : id;
};

// CREATE PRODUCT
router.post("/", authenticateToken, async (req: Request, res: Response) => {
  try {
    const product = await createProduct(req.body);

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to create product",
    });
  }
});

// GET ALL PRODUCTS
router.get("/", authenticateToken, async (_req: Request, res: Response) => {
  try {
    const products = await getProducts();

    return res.status(200).json({
      success: true,
      message: "Products retrieved successfully",
      data: products,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve products",
    });
  }
});

// GET PRODUCT BY ID
router.get("/:id", authenticateToken, async (req: Request, res: Response) => {
  try {
    const id = getParamId(req);
    const product = await getProductById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product retrieved successfully",
      data: product,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve product",
    });
  }
});

// UPDATE PRODUCT
router.put("/:id", authenticateToken, async (req: Request, res: Response) => {
  try {
    const id = getParamId(req);
    const product = await updateProduct(id, req.body);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update product",
    });
  }
});

// DELETE PRODUCT
router.delete("/:id", authenticateToken, async (req: Request, res: Response) => {
  try {
    const id = getParamId(req);
    const product = await deleteProduct(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
      data: product,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to delete product",
    });
  }
});

export default router;