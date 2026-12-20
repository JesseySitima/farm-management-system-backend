
import { supabaseAdmin } from "../config/supabase.js";

export interface CreateServiceCategoryData {
  name: string;
  description?: string | null;
}

export interface UpdateServiceCategoryData {
  name?: string;
  description?: string | null;
  is_active?: boolean;
}

// GET ALL SERVICE CATEGORIES
export const getServiceCategories = async (
  includeInactive = false
) => {
  let query = supabaseAdmin
    .from("service_categories")
    .select("*")
    .order("name", { ascending: true });

  if (!includeInactive) {
    query = query.eq("is_active", true);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// GET SERVICE CATEGORY BY ID
export const getServiceCategoryById = async (
  categoryId: string
) => {
  const { data, error } = await supabaseAdmin
    .from("service_categories")
    .select("*")
    .eq("id", categoryId)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// CREATE SERVICE CATEGORY
export const createServiceCategory = async (
  categoryData: CreateServiceCategoryData
) => {
  const { data, error } = await supabaseAdmin
    .from("service_categories")
    .insert({
      name: categoryData.name.trim(),
      description: categoryData.description?.trim() || null,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// UPDATE SERVICE CATEGORY
export const updateServiceCategory = async (
  categoryId: string,
  categoryData: UpdateServiceCategoryData
) => {
  const updates: UpdateServiceCategoryData = {};

  if (categoryData.name !== undefined) {
    updates.name = categoryData.name.trim();
  }

  if (categoryData.description !== undefined) {
    updates.description = categoryData.description?.trim() || null;
  }

  if (categoryData.is_active !== undefined) {
    updates.is_active = categoryData.is_active;
  }

  const { data, error } = await supabaseAdmin
    .from("service_categories")
    .update(updates)
    .eq("id", categoryId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// DEACTIVATE SERVICE CATEGORY
export const deactivateServiceCategory = async (
  categoryId: string
) => {
  return updateServiceCategory(categoryId, {
    is_active: false,
  });
};

// REACTIVATE SERVICE CATEGORY
export const reactivateServiceCategory = async (
  categoryId: string
) => {
  return updateServiceCategory(categoryId, {
    is_active: true,
  });
};
