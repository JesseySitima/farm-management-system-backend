
import { supabaseAdmin } from "../config/supabase.js";

export interface CreateLivestockFlockData {
  farm_id: string;
  species_id: string;
  flock_code: string;
  breed?: string;
  total_quantity: number;
  male_quantity?: number;
  female_quantity?: number;
  purpose?: string;
  date_established?: string;
  notes?: string;
}

export type UpdateLivestockFlockData =
  Partial<CreateLivestockFlockData>;

// CREATE LIVESTOCK FLOCK
export const createLivestockFlock = async (
  flockData: CreateLivestockFlockData
) => {
  const { data, error } = await supabaseAdmin
    .from("livestock_flocks")
    .insert(flockData)
    .select(`
      *,
      species (
        id,
        name,
        code,
        management_type
      ),
      farms (
        id,
        name,
        farm_code
      )
    `)
    .single();

  if (error) throw new Error(error.message);

  return data;
};

// GET ALL LIVESTOCK FLOCKS
export const getLivestockFlocks = async () => {
  const { data, error } = await supabaseAdmin
    .from("livestock_flocks")
    .select(`
      *,
      species (
        id,
        name,
        code,
        management_type
      ),
      farms (
        id,
        name,
        farm_code
      )
    `)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return data;
};

// GET LIVESTOCK FLOCK BY ID
export const getLivestockFlockById = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("livestock_flocks")
    .select(`
      *,
      species (
        id,
        name,
        code,
        management_type
      ),
      farms (
        id,
        name,
        farm_code
      )
    `)
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);

  return data;
};

// UPDATE LIVESTOCK FLOCK
export const updateLivestockFlock = async (
  id: string,
  flockData: UpdateLivestockFlockData
) => {
  const { data, error } = await supabaseAdmin
    .from("livestock_flocks")
    .update(flockData)
    .eq("id", id)
    .select(`
      *,
      species (
        id,
        name,
        code,
        management_type
      ),
      farms (
        id,
        name,
        farm_code
      )
    `)
    .single();

  if (error) throw new Error(error.message);

  return data;
};

// DELETE LIVESTOCK FLOCK
export const deleteLivestockFlock = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("livestock_flocks")
    .delete()
    .eq("id", id)
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  return data;
};
