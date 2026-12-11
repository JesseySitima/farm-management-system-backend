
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


export type LivestockMovementType =
  | "new_stock"
  | "sale"
  | "death"
  | "adjustment";

export type AdjustmentDirection = "increase" | "decrease";

export interface RecordLivestockMovementData {
  livestock_flock_id: string;
  movement_type: LivestockMovementType;
  male_quantity: number;
  female_quantity: number;
  reason?: string;
  reference_number?: string;
  adjustment_direction?: AdjustmentDirection;
}

export const recordLivestockMovement = async (
  movementData: RecordLivestockMovementData,
  recordedBy: string,
) => {
  const {
    livestock_flock_id,
    movement_type,
    male_quantity,
    female_quantity,
    reason,
    reference_number,
    adjustment_direction,
  } = movementData;

  if (!Number.isInteger(male_quantity) || male_quantity < 0) {
    throw new Error("Male quantity must be a non-negative whole number.");
  }

  if (!Number.isInteger(female_quantity) || female_quantity < 0) {
    throw new Error("Female quantity must be a non-negative whole number.");
  }

  if (male_quantity + female_quantity <= 0) {
    throw new Error("At least one movement quantity must be greater than zero.");
  }

  const { data, error } = await supabaseAdmin.rpc(
    "record_livestock_movement",
    {
      p_livestock_flock_id: livestock_flock_id,
      p_movement_type: movement_type,
      p_male_quantity: male_quantity,
      p_female_quantity: female_quantity,
      p_recorded_by: recordedBy,
      p_reason: reason ?? null,
      p_reference_number: reference_number ?? null,
      p_adjustment_direction: adjustment_direction ?? null,
    },
  );

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// GET MOVEMENT HISTORY FOR AN ANIMAL GROUP
export const getLivestockMovementHistory = async (
  livestockFlockId: string,
) => {
  const { data: movements, error } = await supabaseAdmin
    .from("livestock_movements")
    .select("*")
    .eq("livestock_flock_id", livestockFlockId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  if (!movements || movements.length === 0) {
    return [];
  }

  const userIds = [
    ...new Set(movements.map((movement) => movement.recorded_by)),
  ];

  const { data: users, error: usersError } = await supabaseAdmin
    .from("users")
    .select("id, first_name, last_name")
    .in("id", userIds);

  if (usersError) {
    throw new Error(usersError.message);
  }

  const usersById = new Map(
    (users ?? []).map((user) => [user.id, user]),
  );

  return movements.map((movement) => ({
    ...movement,
    recorded_by_user: usersById.get(movement.recorded_by) ?? null,
  }));
};

