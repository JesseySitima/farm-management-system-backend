import { supabaseAdmin } from "../config/supabase.js";

export interface SetShopProductPriceData {
  shop_id: string;
  product_id: string;
  selling_price: number;
}

// CREATE OR UPDATE A SHOP PRODUCT PRICE
export const setShopProductPrice = async (
  priceData: SetShopProductPriceData
) => {
  if (!Number.isFinite(priceData.selling_price) || priceData.selling_price <= 0) {
    throw new Error("Selling price must be greater than zero");
  }

  // Confirm shop exists and is active
  const { data: shop, error: shopError } = await supabaseAdmin
    .from("shops")
    .select("id, is_active")
    .eq("id", priceData.shop_id)
    .single();

  if (shopError || !shop) {
    throw new Error("Shop not found");
  }

  if (!shop.is_active) {
    throw new Error("Cannot set prices for an inactive shop");
  }

  // Confirm product exists
  const { data: product, error: productError } = await supabaseAdmin
    .from("products")
    .select("id")
    .eq("id", priceData.product_id)
    .single();

  if (productError || !product) {
    throw new Error("Product not found");
  }

  // Insert or update the existing price
  const { data, error } = await supabaseAdmin
    .from("shop_product_prices")
    .upsert(
      {
        shop_id: priceData.shop_id,
        product_id: priceData.product_id,
        selling_price: priceData.selling_price,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "shop_id,product_id",
      }
    )
    .select(`
      *,
      shop:shops(id, name, shop_code),
      product:products(*)
    `)
    .single();

  if (error) throw new Error(error.message);

  return data;
};

// GET ALL SHOP PRODUCT PRICES
export const getShopProductPrices = async () => {
  const { data, error } = await supabaseAdmin
    .from("shop_product_prices")
    .select(`
      *,
      shop:shops(id, name, shop_code),
      product:products(*)
    `)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return data;
};

// GET PRODUCT PRICES FOR A SPECIFIC SHOP
export const getPricesByShop = async (shopId: string) => {
  const { data, error } = await supabaseAdmin
    .from("shop_product_prices")
    .select(`
      *,
      product:products(*)
    `)
    .eq("shop_id", shopId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return data;
};