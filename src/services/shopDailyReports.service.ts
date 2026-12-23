
import { supabaseAdmin } from "../config/supabase.js";

export type ExpensePaymentMethod =
  | "cash"
  | "mobile_money"
  | "bank_transfer";

export interface DailyReportStockCount {
  product_id: string;
  actual_closing_quantity: number;
  notes?: string | null;
}

export interface CreateDailyExpenseData {
  expense_description: string;
  amount: number;
  recipient_name?: string | null;
  payment_method?: ExpensePaymentMethod;
  notes?: string | null;
}

export interface PreviewShopDailyReportData {
  shop_id: string;
  report_date?: string;
}

export interface SubmitCompleteShopDailyReportData {
  shop_id: string;
  report_date?: string;
  items: DailyReportStockCount[];
  expenses: CreateDailyExpenseData[];
  actual_cash_counted: number;
  cash_handed_over?: number | null;
  notes?: string | null;
}

export type DailyReportPermission = "read" | "write";

const REPORT_WRITER_ROLES = ["Sales Officer", "Shop Assistant"];

const getTodayDate = (): string => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Blantyre",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
};

const getReportDate = (date?: string): string => {
  return date || getTodayDate();
};

// GET THE SHOP ASSIGNED TO A USER
export const getAssignedShopId = async (userId: string) => {
  const { data, error } = await supabaseAdmin
    .from("shop_users")
    .select("shop_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error("You are not assigned to any shop");
  }

  return data.shop_id;
};

// CHECK ACCESS TO A SHOP'S REPORTS
export const assertShopReportAccess = async (
  userId: string,
  roleName: string,
  shopId: string,
  permission: DailyReportPermission
) => {
  // Farm Owners can view reports across all shops, but cannot write.
  if (roleName === "Farm Owner") {
    if (permission === "read") {
      return true;
    }

    throw new Error("Farm Owners are not allowed to submit daily reports");
  }

  // Shop Assistants and Sales Officers can only access their assigned shop.
  if (!REPORT_WRITER_ROLES.includes(roleName)) {
    throw new Error("You are not authorized to perform this action");
  }

  const assignedShopId = await getAssignedShopId(userId);

  if (assignedShopId !== shopId) {
    throw new Error("You do not have access to this shop");
  }

  return true;
};

// CHECK ACCESS TO AN EXISTING SUBMITTED REPORT
export const assertDailyReportAccess = async (
  userId: string,
  roleName: string,
  reportId: string,
  permission: DailyReportPermission
) => {
  const { data, error } = await supabaseAdmin
    .from("shop_daily_reports")
    .select("id, shop_id, status")
    .eq("id", reportId)
    .eq("status", "submitted")
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error("Submitted daily report not found");
  }

  await assertShopReportAccess(
    userId,
    roleName,
    data.shop_id,
    permission
  );

  return data;
};

// PREVIEW DAILY REPORT - READ ONLY
export const previewShopDailyReport = async (
  reportData: PreviewShopDailyReportData
) => {
  const reportDate = getReportDate(reportData.report_date);

  const { data, error } = await supabaseAdmin.rpc(
    "preview_shop_daily_report",
    {
      p_shop_id: reportData.shop_id,
      p_report_date: reportDate,
    }
  );

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error("Unable to generate daily report preview");
  }

  const preview = data as Record<string, any>;
  const items = Array.isArray(preview.items) ? preview.items : [];

  const productIds = items.map(
    (item: Record<string, any>) => item.product_id
  );

  let products: Record<string, any>[] = [];

  if (productIds.length > 0) {
    const { data: productData, error: productError } =
      await supabaseAdmin
        .from("products")
        .select(`
          id,
          product_code,
          name,
          unit_of_measure
        `)
        .in("id", productIds);

    if (productError) {
      throw new Error(productError.message);
    }

    products = productData ?? [];
  }

  const productMap = new Map(
    products.map((product) => [product.id, product])
  );

  return {
    ...preview,
    items: items.map((item: Record<string, any>) => ({
      ...item,
      actual_closing_quantity: null,
      stock_variance: null,
      notes: null,
      product: productMap.get(item.product_id) ?? null,
    })),
  };
};

// SUBMIT COMPLETE DAILY REPORT
export const submitCompleteShopDailyReport = async (
  reportData: SubmitCompleteShopDailyReportData,
  userId: string
) => {
  const reportDate = getReportDate(reportData.report_date);

  if (!reportData.shop_id) {
    throw new Error("Shop is required");
  }

  if (
    !Number.isFinite(reportData.actual_cash_counted) ||
    reportData.actual_cash_counted < 0
  ) {
    throw new Error(
      "Actual cash counted must be a valid non-negative number"
    );
  }

  if (
    reportData.cash_handed_over !== undefined &&
    reportData.cash_handed_over !== null &&
    (
      !Number.isFinite(reportData.cash_handed_over) ||
      reportData.cash_handed_over < 0
    )
  ) {
    throw new Error(
      "Cash handed over must be a valid non-negative number"
    );
  }

  if (!Array.isArray(reportData.items)) {
    throw new Error("Stock counts must be provided");
  }

  if (!Array.isArray(reportData.expenses)) {
    throw new Error("Expenses must be provided");
  }

  const productIds = reportData.items.map(
    (item) => item.product_id
  );

  if (new Set(productIds).size !== productIds.length) {
    throw new Error("Duplicate stock count products were provided");
  }

  for (const item of reportData.items) {
    if (!item.product_id) {
      throw new Error("Every stock count must have a product");
    }

    if (
      !Number.isFinite(item.actual_closing_quantity) ||
      item.actual_closing_quantity < 0
    ) {
      throw new Error(
        "Every closing stock quantity must be a valid non-negative number"
      );
    }
  }

  for (const expense of reportData.expenses) {
    if (
      !expense.expense_description?.trim() ||
      !Number.isFinite(expense.amount) ||
      expense.amount <= 0
    ) {
      throw new Error(
        "Every expense requires a description and a valid amount"
      );
    }

    if (
      expense.payment_method &&
      !["cash", "mobile_money", "bank_transfer"].includes(
        expense.payment_method
      )
    ) {
      throw new Error("Invalid expense payment method");
    }
  }

  const { data, error } = await supabaseAdmin.rpc(
    "submit_complete_shop_daily_report",
    {
      p_shop_id: reportData.shop_id,
      p_prepared_by: userId,
      p_report_date: reportDate,
      p_items: reportData.items,
      p_expenses: reportData.expenses,
      p_actual_cash_counted: reportData.actual_cash_counted,
      p_cash_handed_over: reportData.cash_handed_over ?? null,
      p_notes: reportData.notes?.trim() || null,
    }
  );

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// GET SUBMITTED DAILY REPORTS
export const getShopDailyReports = async (filters?: {
  shop_id?: string;
  report_date?: string;
}) => {
  let query = supabaseAdmin
    .from("shop_daily_reports")
    .select(`
      *,
      shop:shops(id, name, shop_code)
    `)
    .eq("status", "submitted")
    .order("report_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (filters?.shop_id) {
    query = query.eq("shop_id", filters.shop_id);
  }

  if (filters?.report_date) {
    query = query.eq("report_date", filters.report_date);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// GET SUBMITTED DAILY REPORT DETAILS
export const getShopDailyReportById = async (reportId: string) => {
  const { data, error } = await supabaseAdmin
    .from("shop_daily_reports")
    .select(`
      *,
      shop:shops(id, name, shop_code),
      items:shop_daily_report_items(
        *,
        product:products(
          id,
          product_code,
          name,
          unit_of_measure
        )
      ),
      expenses:shop_daily_expenses(*)
    `)
    .eq("id", reportId)
    .eq("status", "submitted")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};
