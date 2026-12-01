import { supabaseAdmin } from "../config/supabase.js";

export interface CreateProductTransferItem {
  product_id: string;
  quantity_dispatched: number;
  notes?: string;
}

export interface CreateProductTransferData {
  farm_id: string;
  shop_id: string;
  notes?: string;
  items: CreateProductTransferItem[];
}

// CREATE PRODUCT TRANSFER
export const createProductTransfer = async (
  transferData: CreateProductTransferData,
  userId: string
) => {
  if (!transferData.items || transferData.items.length === 0) {
    throw new Error("A transfer must contain at least one product");
  }

  const productIds = transferData.items.map(item => item.product_id);

  if (new Set(productIds).size !== productIds.length) {
    throw new Error("Duplicate products are not allowed in a transfer");
  }

  for (const item of transferData.items) {
    if (
      !Number.isFinite(item.quantity_dispatched) ||
      item.quantity_dispatched <= 0
    ) {
      throw new Error("Each product quantity must be greater than zero");
    }
  }

  // Verify farm
  const { data: farm, error: farmError } = await supabaseAdmin
    .from("farms")
    .select("id, is_active")
    .eq("id", transferData.farm_id)
    .single();

  if (farmError || !farm) {
    throw new Error("Farm not found");
  }

  if (!farm.is_active) {
    throw new Error("Cannot create a transfer from an inactive farm");
  }

  // Verify shop
  const { data: shop, error: shopError } = await supabaseAdmin
    .from("shops")
    .select("id, is_active")
    .eq("id", transferData.shop_id)
    .single();

  if (shopError || !shop) {
    throw new Error("Shop not found");
  }

  if (!shop.is_active) {
    throw new Error("Cannot transfer products to an inactive shop");
  }

  // Verify products
  const { data: products, error: productsError } = await supabaseAdmin
    .from("products")
    .select("id")
    .in("id", productIds);

  if (productsError) {
    throw new Error(productsError.message);
  }

  if (!products || products.length !== productIds.length) {
    throw new Error("One or more products do not exist");
  }

  // Create transfer header
  const { data: transfer, error: transferError } = await supabaseAdmin
    .from("product_transfers")
    .insert({
      farm_id: transferData.farm_id,
      shop_id: transferData.shop_id,
      notes: transferData.notes,
      created_by: userId,
    })
    .select()
    .single();

  if (transferError) {
    throw new Error(transferError.message);
  }

  // Create transfer items
  const items = transferData.items.map(item => ({
    transfer_id: transfer.id,
    product_id: item.product_id,
    quantity_dispatched: item.quantity_dispatched,
    notes: item.notes,
  }));

  const { error: itemsError } = await supabaseAdmin
    .from("product_transfer_items")
    .insert(items);

  if (itemsError) {
    // Clean up the header if item creation fails
    await supabaseAdmin
      .from("product_transfers")
      .delete()
      .eq("id", transfer.id);

    throw new Error(itemsError.message);
  }

  return await getProductTransferById(transfer.id);
};

// GET ALL PRODUCT TRANSFERS
export const getProductTransfers = async () => {
  const { data, error } = await supabaseAdmin
    .from("product_transfers")
    .select(`
      *,
      farm:farms(id, name, farm_code),
      shop:shops(id, name, shop_code),
      items:product_transfer_items(
        *,
        product:products(id, name, product_code, unit_of_measure)
      )
    `)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return data;
};

// GET PRODUCT TRANSFER BY ID
export const getProductTransferById = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("product_transfers")
    .select(`
      *,
      farm:farms(id, name, farm_code),
      shop:shops(id, name, shop_code),
      items:product_transfer_items(
        *,
        product:products(id, name, product_code, unit_of_measure)
      )
    `)
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);

  return data;
};

// DISPATCH PRODUCT TRANSFER
export const dispatchProductTransfer = async (
  transferId: string,
  userId: string
) => {
  const { data, error } = await supabaseAdmin.rpc(
    "dispatch_product_transfer",
    {
      p_transfer_id: transferId,
      p_dispatched_by: userId,
    }
  );

  if (error) {
    throw new Error(error.message);
  }

  return await getProductTransferById(transferId);
};

export interface ReceiveProductTransferItem {
  product_id: string;
  quantity_received: number;
}

// RECEIVE PRODUCT TRANSFER
export const receiveProductTransfer = async (
  transferId: string,
  userId: string,
  items: ReceiveProductTransferItem[]
) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("At least one received product is required");
  }

  const { error } = await supabaseAdmin.rpc(
    "receive_product_transfer",
    {
      p_transfer_id: transferId,
      p_received_by: userId,
      p_items: items,
    }
  );

  if (error) {
    throw new Error(error.message);
  }

  return await getProductTransferById(transferId);
};