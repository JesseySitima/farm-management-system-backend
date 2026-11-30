import { supabaseAdmin } from "../config/supabase.js";

export interface CreateInventoryCategoryData {
  name: string;
  description?: string;
}

export interface UpdateInventoryCategoryData {
  name?: string;
  description?: string;
  is_active?: boolean;
}

// CREATE INVENTORY CATEGORY
export const createInventoryCategory = async (
  categoryData: CreateInventoryCategoryData
) => {
  const { data, error } = await supabaseAdmin
    .from("inventory_categories")
    .insert(categoryData)
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  return data;
};

// GET ALL INVENTORY CATEGORIES
export const getInventoryCategories = async () => {
  const { data, error } = await supabaseAdmin
    .from("inventory_categories")
    .select("*")
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);

  return data;
};

// GET INVENTORY CATEGORY BY ID
export const getInventoryCategoryById = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("inventory_categories")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data;
};

// UPDATE INVENTORY CATEGORY
export const updateInventoryCategory = async (
  id: string,
  categoryData: UpdateInventoryCategoryData
) => {
  const { data, error } = await supabaseAdmin
    .from("inventory_categories")
    .update(categoryData)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data;
};

// DELETE INVENTORY CATEGORY
export const deleteInventoryCategory = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("inventory_categories")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data;
};