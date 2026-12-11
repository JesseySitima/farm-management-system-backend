
import { supabaseAdmin } from "../config/supabase.js";

export interface CreateLivestockFlockData {
  farm_id: string;
  species_id: string;
  breed?: string;
  total_quantity: number;
  male_quantity?: number;
  female_quantity?: number;
  purpose?: string;
  date_established?: string;
  notes?: string;
}

export type UpdateLivestockFlockData = Partial<CreateLivestockFlockData>;

const getGeneratedGroupCode = async (
  farmId: string,
  speciesId: string,
) => {
  const [farmResult, speciesResult] = await Promise.all([
    supabaseAdmin
      .from("farms")
      .select("id, farm_code, is_active")
      .eq("id", farmId)
      .single(),

    supabaseAdmin
      .from("species")
      .select("id, code, management_type, is_active")
      .eq("id", speciesId)
      .single(),
  ]);

  if (farmResult.error || !farmResult.data) {
    throw new Error("The selected farm could not be found.");
  }

  if (speciesResult.error || !speciesResult.data) {
    throw new Error("The selected species could not be found.");
  }

  const farm = farmResult.data;
  const species = speciesResult.data;

  if (!farm.is_active) {
    throw new Error("You cannot register a group under an inactive farm.");
  }

  if (!species.is_active) {
    throw new Error("You cannot register an inactive species.");
  }

  if (species.management_type !== "flock") {
    throw new Error("This species is not configured for group management.");
  }

  const farmCode = farm.farm_code
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "-");

  const speciesCode = species.code
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "-");

  return `${speciesCode}-${farmCode}`;
};

// CREATE ANIMAL GROUP
export const createLivestockFlock = async (
  flockData: CreateLivestockFlockData,
) => {
  const flockCode = await getGeneratedGroupCode(
    flockData.farm_id,
    flockData.species_id,
  );

  // Check whether this farm already has a group for this species.
  const { data: existingGroup, error: checkError } = await supabaseAdmin
    .from("livestock_flocks")
    .select("id")
    .eq("farm_id", flockData.farm_id)
    .eq("species_id", flockData.species_id)
    .maybeSingle();

  if (checkError) throw new Error(checkError.message);

  if (existingGroup) {
    throw new Error(
      "An animal group for this species already exists on this farm.",
    );
  }

  const { data, error } = await supabaseAdmin
    .from("livestock_flocks")
    .insert({
      ...flockData,
      flock_code: flockCode,
    })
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

  if (error) {
    // PostgreSQL unique constraint violation.
    if (error.code === "23505") {
      throw new Error(
        "An animal group for this species already exists on this farm.",
      );
    }

    throw new Error(error.message);
  }

  return data;
};

// GET ALL ANIMAL GROUPS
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

// GET ANIMAL GROUP BY ID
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

// UPDATE ANIMAL GROUP
export const updateLivestockFlock = async (
  id: string,
  flockData: UpdateLivestockFlockData,
) => {
  const { data: currentGroup, error: currentError } = await supabaseAdmin
    .from("livestock_flocks")
    .select("id, farm_id, species_id")
    .eq("id", id)
    .single();

  if (currentError || !currentGroup) {
    throw new Error("Animal group not found.");
  }

  const nextFarmId = flockData.farm_id ?? currentGroup.farm_id;
  const nextSpeciesId = flockData.species_id ?? currentGroup.species_id;

  const identityChanged =
    nextFarmId !== currentGroup.farm_id ||
    nextSpeciesId !== currentGroup.species_id;

  let updatePayload: Record<string, unknown> = {
    ...flockData,
  };

  if (identityChanged) {
    const { data: existingGroup, error: checkError } = await supabaseAdmin
      .from("livestock_flocks")
      .select("id")
      .eq("farm_id", nextFarmId)
      .eq("species_id", nextSpeciesId)
      .neq("id", id)
      .maybeSingle();

    if (checkError) throw new Error(checkError.message);

    if (existingGroup) {
      throw new Error(
        "An animal group for this species already exists on this farm.",
      );
    }

    updatePayload.flock_code = await getGeneratedGroupCode(
      nextFarmId,
      nextSpeciesId,
    );
  }

  const { data, error } = await supabaseAdmin
    .from("livestock_flocks")
    .update(updatePayload)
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

  if (error) {
    if (error.code === "23505") {
      throw new Error(
        "An animal group for this species already exists on this farm.",
      );
    }

    throw new Error(error.message);
  }

  return data;
};

// DELETE ANIMAL GROUP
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
