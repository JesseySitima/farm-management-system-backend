
import { supabaseAdmin } from "../config/supabase.js";

export interface CreateLivestockData {
  farm_id: string;
  species_id: string;
  animal_code: string;
  breed?: string;
  sex?: "male" | "female" | "unknown";
  date_of_birth?: string;
  acquisition_date?: string;
  acquisition_type?: string;
  notes?: string;
}

export type UpdateLivestockData = Partial<CreateLivestockData>;

// CREATE LIVESTOCK
export const createLivestock = async (
  livestockData: CreateLivestockData
) => {
  const { data, error } = await supabaseAdmin
    .from("livestock")
    .insert(livestockData)
    .select(`
      *,
      species (
        id,
        name,
        code,
        management_type
      )
    `)
    .single();

  if (error) throw new Error(error.message);

  return data;
};

// GET ALL LIVESTOCK
export const getLivestock = async () => {
  const { data, error } = await supabaseAdmin
    .from("livestock")
    .select(`
      *,
      species (
        id,
        name,
        code,
        management_type
      )
    `)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return data;
};

// GET LIVESTOCK BY ID
export const getLivestockById = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("livestock")
    .select(`
      *,
      species (
        id,
        name,
        code,
        management_type
      )
    `)
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);

  return data;
};

// UPDATE LIVESTOCK
export const updateLivestock = async (
  id: string,
  livestockData: UpdateLivestockData
) => {
  const { data, error } = await supabaseAdmin
    .from("livestock")
    .update(livestockData)
    .eq("id", id)
    .select(`
      *,
      species (
        id,
        name,
        code,
        management_type
      )
    `)
    .single();

  if (error) throw new Error(error.message);

  return data;
};

// DELETE LIVESTOCK
export const deleteLivestock = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("livestock")
    .delete()
    .eq("id", id)
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  return data;
};
