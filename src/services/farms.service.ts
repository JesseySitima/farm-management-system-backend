
import { supabaseAdmin } from "../config/supabase.js";

export interface CreateFarmData {
  name: string;
  farm_code: string;
  description?: string;
  location: string;
  district?: string;
  region?: string;
  size?: number;
  size_unit?: string;
  contact_person?: string;
  phone?: string;
  email?: string;
}

export type UpdateFarmData = Partial<CreateFarmData>;

export type FarmStatus = "active" | "inactive" | "all";

// CREATE FARM
export const createFarm = async (farmData: CreateFarmData) => {
  const { data, error } = await supabaseAdmin
    .from("farms")
    .insert(farmData)
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  return data;
};

// GET FARMS BY STATUS
export const getFarms = async (
  status: FarmStatus = "active"
) => {
  let query = supabaseAdmin
    .from("farms")
    .select("*")
    .order("created_at", { ascending: false });

  if (status === "active") {
    query = query.eq("is_active", true);
  } else if (status === "inactive") {
    query = query.eq("is_active", false);
  }

  const { data, error } = await query;

  if (error) throw new Error(error.message);

  return data;
};

// GET FARM BY ID
export const getFarmById = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("farms")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);

  return data;
};

// UPDATE FARM
export const updateFarm = async (
  id: string,
  farmData: UpdateFarmData
) => {
  const { data, error } = await supabaseAdmin
    .from("farms")
    .update({
      ...farmData,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  return data;
};

// DEACTIVATE FARM (SOFT DELETE)
export const deleteFarm = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("farms")
    .update({
      is_active: false,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  return data;
};

// REACTIVATE FARM
export const activateFarm = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("farms")
    .update({
      is_active: true,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  return data;
};
