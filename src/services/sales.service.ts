
import { supabaseAdmin } from "../config/supabase.js";

export interface CreateSaleItem {
  product_id: string;
  quantity: number;
}

export interface CreateSaleData {
  shop_id: string;
  items: CreateSaleItem[];
  payment_method:
    | "cash"
    | "mobile_money"
    | "bank_transfer"
    | "card";
  discount_amount?: number;
  notes?: string;
}

// CREATE SALE
export const createSale = async (
  saleData: CreateSaleData,
  userId: string
) => {
  const { data, error } = await supabaseAdmin.rpc(
    "process_shop_sale",
    {
      p_shop_id: saleData.shop_id,
      p_sold_by: userId,
      p_items: saleData.items,
      p_payment_method: saleData.payment_method,
      p_discount_amount: saleData.discount_amount ?? 0,
      p_notes: saleData.notes ?? null,
    }
  );

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// GET ALL SALES
export const getSales = async () => {
  const { data, error } = await supabaseAdmin
    .from("sales")
    .select(`
      *,
      shop:shops(id, name, shop_code),
      seller:users(id, first_name, last_name, email),
      items:sale_items(
        *,
        product:products(id, name, product_code, unit_of_measure)
      )
    `)
    .order("sale_date", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// GET SALE BY ID
export const getSaleById = async (saleId: string) => {
  const { data, error } = await supabaseAdmin
    .from("sales")
    .select(`
      *,
      shop:shops(id, name, shop_code),
      seller:users(id, first_name, last_name, email),
      items:sale_items(
        *,
        product:products(id, name, product_code, unit_of_measure)
      )
    `)
    .eq("id", saleId)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// GET SHOP SALES ANALYTICS
export const getShopSalesAnalytics = async (
  startDate: string,
  endDate: string,
  shopId?: string
) => {
  const { data, error } = await supabaseAdmin.rpc(
    "get_shop_sales_analytics",
    {
      p_start_date: startDate,
      p_end_date: endDate,
      p_shop_id: shopId ?? null,
    }
  );

  if (error) {
    throw new Error(error.message);
  }

  return data;
};