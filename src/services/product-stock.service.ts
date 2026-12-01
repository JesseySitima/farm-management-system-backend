import { supabaseAdmin } from "../config/supabase.js";

// GET ALL PRODUCT STOCK BALANCES
export const getProductStockBalances = async () => {
  const { data, error } = await supabaseAdmin.rpc(
    "get_product_stock_balances"
  );

  if (error) throw new Error(error.message);

  return data;
};

// GET PRODUCT STOCK BALANCES FOR A FARM
export const getFarmProductStock = async (farmId: string) => {
  const { data, error } = await supabaseAdmin.rpc(
    "get_product_stock_balances"
  );

  if (error) throw new Error(error.message);

  return (data ?? []).filter(
    (item: { farm_id: string | null }) => item.farm_id === farmId
  );
};

// GET PRODUCT STOCK BALANCES FOR A SHOP
export const getShopProductStock = async (shopId: string) => {
  const { data, error } = await supabaseAdmin.rpc(
    "get_product_stock_balances"
  );

  if (error) throw new Error(error.message);

  return (data ?? []).filter(
    (item: { shop_id: string | null }) => item.shop_id === shopId
  );
};

// GET PRODUCT STOCK CURRENTLY IN TRANSIT
export const getProductStockInTransit = async () => {
  const { data, error } = await supabaseAdmin.rpc(
    "get_product_stock_balances"
  );

  if (error) throw new Error(error.message);

  return (data ?? []).filter(
    (item: { location_type: string }) => item.location_type === "transit"
  );
};

// GET PRODUCT STOCK MOVEMENT HISTORY
export const getProductStockMovements = async () => {
  const { data, error } = await supabaseAdmin
    .from("product_stock_movements")
    .select(`
      *,
      product:products(id, name, product_code),
      farm:farms(id, name, farm_code),
      shop:shops(id, name, shop_code)
    `)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return data;
};