
import { supabaseAdmin } from "../config/supabase.js";

export interface SetShopProductPriceData {
  shop_id: string;
  product_id: string;
  selling_unit_id: string;
  selling_price: number;
}

// CREATE OR UPDATE A SHOP PRODUCT PRICE
export const setShopProductPrice = async (
  priceData: SetShopProductPriceData
) => {
  if (
    !Number.isFinite(priceData.selling_price) ||
    priceData.selling_price <= 0
  ) {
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

  // Confirm selling unit belongs to the selected product
  const { data: sellingUnit, error: sellingUnitError } =
    await supabaseAdmin
      .from("product_selling_units")
      .select("id, product_id, unit_name, conversion_factor, is_active")
      .eq("id", priceData.selling_unit_id)
      .eq("product_id", priceData.product_id)
      .single();

  if (sellingUnitError || !sellingUnit) {
    throw new Error(
      "The selected selling unit does not belong to this product"
    );
  }

  if (!sellingUnit.is_active) {
    throw new Error("Cannot set prices for an inactive selling unit");
  }

  // Insert or update the price for this specific selling unit
  const { data, error } = await supabaseAdmin
    .from("shop_product_prices")
    .upsert(
      {
        shop_id: priceData.shop_id,
        product_id: priceData.product_id,
        selling_unit_id: priceData.selling_unit_id,
        selling_price: priceData.selling_price,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "shop_id,product_id,selling_unit_id",
      }
    )
    .select(`
      *,
      shop:shops(id, name, shop_code),
      product:products(*),
      selling_unit:product_selling_units(
        id,
        unit_name,
        conversion_factor,
        is_default
      )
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
      product:products(*),
      selling_unit:product_selling_units(
        id,
        unit_name,
        conversion_factor,
        is_default
      )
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
      product:products(*),
      selling_unit:product_selling_units(
        id,
        unit_name,
        conversion_factor,
        is_default
      )
    `)
    .eq("shop_id", shopId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return data;
};


// GET ACTIVE SELLING UNITS FOR A PRODUCT
export const getSellingUnitsByProduct = async (
  productId: string
) => {
  // Confirm product exists
  const { data: product, error: productError } = await supabaseAdmin
    .from("products")
    .select("id")
    .eq("id", productId)
    .single();

  if (productError || !product) {
    throw new Error("Product not found");
  }

  const { data, error } = await supabaseAdmin
    .from("product_selling_units")
    .select(`
      id,
      product_id,
      unit_name,
      conversion_factor,
      is_default,
      is_active
    `)
    .eq("product_id", productId)
    .eq("is_active", true)
    .order("is_default", { ascending: false })
    .order("unit_name", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data;
};
