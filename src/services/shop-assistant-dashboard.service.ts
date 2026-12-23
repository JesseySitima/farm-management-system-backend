
import { supabaseAdmin } from "../config/supabase.js";
import { getShopByUser } from "./shop-users.service.js";

export type ShopAssistantDashboardErrorCode =
  | "SHOP_NOT_ASSIGNED"
  | "SHOP_INACTIVE"
  | "DASHBOARD_DATA_ERROR";

export class ShopAssistantDashboardError extends Error {
  public readonly code: ShopAssistantDashboardErrorCode;
  public readonly statusCode: number;

  constructor(
    code: ShopAssistantDashboardErrorCode,
    message: string,
    statusCode: number
  ) {
    super(message);

    this.name = "ShopAssistantDashboardError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

// GET SHOP ASSISTANT DASHBOARD
export const getShopAssistantDashboard = async (userId: string) => {
  // 1. Get the shop assigned to the logged-in user
  let assignment;

  try {
    assignment = await getShopByUser(userId);
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "";

    if (
      /not assigned|no shop assigned|shop assignment not found/i.test(
        errorMessage
      )
    ) {
      throw new ShopAssistantDashboardError(
        "SHOP_NOT_ASSIGNED",
        "No shop has been assigned to your account. Please contact your Farm Owner or administrator.",
        404
      );
    }

    throw error;
  }

  if (!assignment || !assignment.shop) {
    throw new ShopAssistantDashboardError(
      "SHOP_NOT_ASSIGNED",
      "No shop has been assigned to your account. Please contact your Farm Owner or administrator.",
      404
    );
  }

  const shop = assignment.shop;

  // 2. Check whether the assigned shop is active
  if (!shop.is_active) {
    throw new ShopAssistantDashboardError(
      "SHOP_INACTIVE",
      "Your assigned shop is currently inactive. Please contact your Farm Owner or administrator.",
      403
    );
  }

  // 3. Get today's date using Malawi local time
  const dateParts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Blantyre",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const getDatePart = (type: string) =>
    dateParts.find((part) => part.type === type)?.value ?? "";

  const today = `${getDatePart("year")}-${getDatePart("month")}-${getDatePart("day")}`;

  const nextDayDate = new Date(`${today}T00:00:00.000Z`);
  nextDayDate.setUTCDate(nextDayDate.getUTCDate() + 1);

  const nextDay = nextDayDate.toISOString().slice(0, 10);

  // Malawi uses UTC+02:00
  const startOfDay = new Date(
    `${today}T00:00:00+02:00`
  ).toISOString();

  const startOfNextDay = new Date(
    `${nextDay}T00:00:00+02:00`
  ).toISOString();

  // 4. Retrieve today's sales, recent sales and stock
  const [todaySalesResult, recentSalesResult, stockResult] =
    await Promise.all([
      supabaseAdmin
        .from("sales")
        .select("id, total_amount")
        .eq("shop_id", shop.id)
        .gte("sale_date", startOfDay)
        .lt("sale_date", startOfNextDay),

      supabaseAdmin
        .from("sales")
        .select(`
          id,
          sale_date,
          total_amount,
          payment_method,
          seller:users(id, first_name, last_name)
        `)
        .eq("shop_id", shop.id)
        .order("sale_date", { ascending: false })
        .limit(5),

      supabaseAdmin.rpc("get_product_stock_balances"),
    ]);

  // 5. Check database errors
  if (todaySalesResult.error) {
    console.error(
      "Dashboard today's sales error:",
      todaySalesResult.error
    );

    throw new ShopAssistantDashboardError(
      "DASHBOARD_DATA_ERROR",
      "We couldn't retrieve today's sales information. Please try again.",
      500
    );
  }

  if (recentSalesResult.error) {
    console.error(
      "Dashboard recent sales error:",
      recentSalesResult.error
    );

    throw new ShopAssistantDashboardError(
      "DASHBOARD_DATA_ERROR",
      "We couldn't retrieve recent sales. Please try again.",
      500
    );
  }

  if (stockResult.error) {
    console.error(
      "Dashboard stock error:",
      stockResult.error
    );

    throw new ShopAssistantDashboardError(
      "DASHBOARD_DATA_ERROR",
      "We couldn't retrieve your shop's stock information. Please try again.",
      500
    );
  }

  // 6. Filter stock belonging to this shop only
  const shopStock = (stockResult.data ?? []).filter(
    (item: {
      shop_id: string | null;
      current_stock: number;
    }) =>
      item.shop_id === shop.id &&
      Number(item.current_stock) > 0
  );

  // 7. Calculate today's revenue
  const todaySales = todaySalesResult.data ?? [];

  const todayRevenue = todaySales.reduce(
    (total, sale) =>
      total + Number(sale.total_amount || 0),
    0
  );

  // 8. Return dashboard data
  return {
    shop: {
      id: shop.id,
      name: shop.name,
      shop_code: shop.shop_code,
    },

    summary: {
      today_revenue: todayRevenue,
      today_transactions: todaySales.length,
      available_products: shopStock.length,
    },

    stock: shopStock,

    recent_sales: recentSalesResult.data ?? [],
  };
};
