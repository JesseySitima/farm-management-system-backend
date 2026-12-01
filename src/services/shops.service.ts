import { supabaseAdmin } from "../config/supabase.js";

export interface CreateShopData {
  name: string;
  description?: string;
  location: string;
  district?: string;
  region?: string;
  contact_person?: string;
  phone?: string;
  email?: string;
}

export type UpdateShopData = Partial<CreateShopData>;

// CREATE SHOP
export const createShop = async (shopData: CreateShopData) => {
  const { data, error } = await supabaseAdmin
    .from("shops")
    .insert(shopData)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// GET ALL SHOPS
export const getShops = async () => {
  const { data, error } = await supabaseAdmin
    .from("shops")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// GET SHOP BY ID
export const getShopById = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("shops")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// UPDATE SHOP
export const updateShop = async (
  id: string,
  shopData: UpdateShopData
) => {
  const { data, error } = await supabaseAdmin
    .from("shops")
    .update({
      ...shopData,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// DEACTIVATE SHOP
export const deactivateShop = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("shops")
    .update({
      is_active: false,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};