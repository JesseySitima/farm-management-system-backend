import { Router } from "express";
import {
  setShopProductPrice,
  getShopProductPrices,
  getPricesByShop,
} from "../services/shop-product-prices.service.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

// GET ALL SHOP PRODUCT PRICES
router.get("/", authenticateToken, async (_req, res) => {
  try {
    const prices = await getShopProductPrices();

    res.status(200).json({
      success: true,
      data: prices,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Failed to retrieve shop product prices",
    });
  }
});

// GET PRODUCT PRICES FOR A SHOP
router.get("/shop/:shopId", authenticateToken, async (req, res) => {
  try {
    const prices = await getPricesByShop(req.params.shopId as string);

    res.status(200).json({
      success: true,
      data: prices,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Failed to retrieve shop prices",
    });
  }
});

// CREATE OR UPDATE A SHOP PRODUCT PRICE
router.put("/", authenticateToken, async (req, res) => {
  try {
    const { shop_id, product_id, selling_price } = req.body;

    if (!shop_id || !product_id || selling_price === undefined) {
      res.status(400).json({
        success: false,
        message: "shop_id, product_id and selling_price are required",
      });
      return;
    }

    const price = await setShopProductPrice({
      shop_id,
      product_id,
      selling_price: Number(selling_price),
    });

    res.status(200).json({
      success: true,
      message: "Shop product price saved successfully",
      data: price,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Failed to save shop product price",
    });
  }
});

export default router;