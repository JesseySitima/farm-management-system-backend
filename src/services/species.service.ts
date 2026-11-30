import { supabaseAdmin } from "../config/supabase.js";

export interface CreateSpeciesData {
  name: string;
  code: string;
  management_type: "individual" | "flock";
  description?: string;
}

export type UpdateSpeciesData = Partial<CreateSpeciesData>;

// CREATE SPECIES
export const createSpecies = async (
  speciesData: CreateSpeciesData
) => {
  const { data, error } = await supabaseAdmin
    .from("species")
    .insert(speciesData)
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  return data;
};

// GET ALL SPECIES
export const getSpecies = async () => {
  const { data, error } = await supabaseAdmin
    .from("species")
    .select("*")
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);

  return data;
};

// GET SPECIES BY ID
export const getSpeciesById = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("species")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data;
};

// UPDATE SPECIES
export const updateSpecies = async (
  id: string,
  speciesData: UpdateSpeciesData
) => {
  const { data, error } = await supabaseAdmin
    .from("species")
    .update(speciesData)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data;
};

// DELETE SPECIES
export const deleteSpecies = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("species")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data;
};