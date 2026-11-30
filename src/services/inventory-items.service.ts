
import { supabaseAdmin } from "../config/supabase.js";

export interface CreateInventoryItemData {
  name: string;
  category_id: string;
  unit_of_measure: string;
  minimum_stock_level?: number;
  description?: string;
}

export type UpdateInventoryItemData =
  Partial<CreateInventoryItemData>;

const inventoryItemSelect = `
  *,
  inventory_categories (
    id,
    name
  )
`;

// CREATE INVENTORY ITEM
export const createInventoryItem = async (
  itemData: CreateInventoryItemData
) => {
  const { data, error } = await supabaseAdmin
    .from("inventory_items")
    .insert(itemData)
    .select(inventoryItemSelect)
    .single();

  if (error) throw new Error(error.message);

  return data;
};

// GET ALL INVENTORY ITEMS
export const getInventoryItems = async () => {
  const { data, error } = await supabaseAdmin
    .from("inventory_items")
    .select(inventoryItemSelect)
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);

  return data;
};

// GET INVENTORY ITEM BY ID
export const getInventoryItemById = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("inventory_items")
    .select(inventoryItemSelect)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data;
};

// UPDATE INVENTORY ITEM
export const updateInventoryItem = async (
  id: string,
  itemData: UpdateInventoryItemData
) => {
  const { data, error } = await supabaseAdmin
    .from("inventory_items")
    .update(itemData)
    .eq("id", id)
    .select(inventoryItemSelect)
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data;
};

// DELETE INVENTORY ITEM
export const deleteInventoryItem = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("inventory_items")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data;
};
