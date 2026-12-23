
import { Router } from "express";

import authRouter from "./auth.routes.js";
import rolesRouter from "./roles.routes.js";
import usersRouter from "./users.routes.js";
import farmsRouter from "./farms.routes.js";
import speciesRouter from "./species.routes.js";
import livestockRouter from "./livestock.routes.js";
import livestockFlocksRouter from "./livestock-flocks.routes.js";
import inventoryCategoriesRouter from "./inventory-categories.routes.js";
import inventoryItemsRouter from "./inventory-items.routes.js";
import suppliersRouter from "./suppliers.routes.js";
import stockReceiptsRouter from "./stock-receipts.routes.js";
import stockMovementsRouter from "./stock-movements.routes.js";
import productsRouter from "./products.routes.js";
import productCollectionsRouter from "./product-collections.routes.js";
import vaccinationRecordsRouter from "./vaccination-records.routes.js";
import shopsRouter from "./shops.routes.js";
import shopUsersRouter from "./shop-users.routes.js";
import shopProductPricesRouter from "./shop-product-prices.routes.js";
import productStockRouter from "./product-stock.routes.js";
import productTransfersRoutes from "./product-transfers.routes.js";
import salesRoutes from "./sales.routes.js";
import farmOwnerDashboardRoutes from "./farm-owner-dashboard.routes.js";
import employeesRouter from "./employees.routes.js";
import employeeCashAdvancesRoutes from "./employeeCashAdvances.routes.js";
import shopDailyReportsRouter from "./shopDailyReports.routes.js";
import serviceCategoriesRouter from "./service-categories.routes.js";
import servicesRoutes from "./services.routes.js";
import serviceSalesRouter from "./service-sales.routes.js";
import serviceSalePaymentsRouter from "./service-sale-payments.routes.js";
import shopAssistantDashboardRoutes from "./shop-assistant-dashboard.routes.js";

import {
  authenticateToken,
  requirePasswordChanged,
} from "../middleware/auth.middleware.js";

const router = Router();

// ==========================================
// PUBLIC ROUTES
// ==========================================

// API welcome endpoint
router.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the Farm Management API",
    version: "1.0.0",
  });
});

// Authentication routes
// Login, registration, current user and password change
router.use("/auth", authRouter);

// ==========================================
// PROTECTED ROUTES
// ==========================================

// All routes below require:
// 1. A valid JWT token.
// 2. Completion of mandatory first-time password change.

router.use(authenticateToken, requirePasswordChanged);

// ==========================================
// USER MANAGEMENT
// ==========================================

router.use("/roles", rolesRouter);
router.use("/users", usersRouter);
router.use("/employees", employeesRouter);

// ==========================================
// FARM MANAGEMENT
// ==========================================

router.use("/farms", farmsRouter);
router.use("/livestock", livestockRouter);
router.use("/livestock-flocks", livestockFlocksRouter);
router.use("/species", speciesRouter);

// ==========================================
// INVENTORY MANAGEMENT
// ==========================================

router.use("/inventory-categories", inventoryCategoriesRouter);
router.use("/inventory-items", inventoryItemsRouter);
router.use("/suppliers", suppliersRouter);
router.use("/stock-receipts", stockReceiptsRouter);
router.use("/stock-movements", stockMovementsRouter);

// ==========================================
// PRODUCT MANAGEMENT
// ==========================================

router.use("/products", productsRouter);
router.use("/product-collections", productCollectionsRouter);
router.use("/vaccination-records", vaccinationRecordsRouter);

// ==========================================
// SHOP MANAGEMENT
// ==========================================

router.use("/shops", shopsRouter);
router.use("/shop-users", shopUsersRouter);
router.use("/shop-product-prices", shopProductPricesRouter);
router.use("/product-stock", productStockRouter);
router.use("/product-transfers", productTransfersRoutes);
router.use("/sales", salesRoutes);
router.use("/shop-daily-reports", shopDailyReportsRouter);

// ==========================================
// FINANCIAL MANAGEMENT
// ==========================================

router.use("/farm-owner-dashboard", farmOwnerDashboardRoutes);
router.use("/employee-cash-advances", employeeCashAdvancesRoutes);
router.use(
  "/shop-assistant/dashboard",
  shopAssistantDashboardRoutes
);
// ==========================================
// SERVICE MANAGEMENT
// ==========================================

router.use("/service-categories", serviceCategoriesRouter);
router.use("/services", servicesRoutes);
router.use("/service-sales", serviceSalesRouter);
router.use("/service-sale-payments", serviceSalePaymentsRouter);

export default router;
