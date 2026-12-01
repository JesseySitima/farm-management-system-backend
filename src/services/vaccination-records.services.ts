import { supabaseAdmin } from "../config/supabase.js";

export interface CreateVaccinationRecordData {
  farm_id: string;
  inventory_item_id: string;
  livestock_id?: string;
  livestock_flock_id?: string;
  vaccination_date?: string;
  animals_vaccinated: number;
  quantity_used: number;
  dosage?: string;
  administration_method?: string;
  batch_number?: string;
  expiry_date?: string;
  administered_by?: string;
  next_due_date?: string;
  notes?: string;
}

export const createVaccinationRecord = async (
  vaccinationData: CreateVaccinationRecordData
) => {
  const { data, error } = await supabaseAdmin.rpc(
    "create_vaccination_record",
    {
      p_farm_id: vaccinationData.farm_id,
      p_inventory_item_id: vaccinationData.inventory_item_id,
      p_livestock_id: vaccinationData.livestock_id ?? null,
      p_livestock_flock_id:
        vaccinationData.livestock_flock_id ?? null,
      p_vaccination_date:
        vaccinationData.vaccination_date ?? null,
      p_animals_vaccinated: vaccinationData.animals_vaccinated,
      p_quantity_used: vaccinationData.quantity_used,
      p_dosage: vaccinationData.dosage ?? null,
      p_administration_method:
        vaccinationData.administration_method ?? null,
      p_batch_number: vaccinationData.batch_number ?? null,
      p_expiry_date: vaccinationData.expiry_date ?? null,
      p_administered_by: vaccinationData.administered_by ?? null,
      p_next_due_date: vaccinationData.next_due_date ?? null,
      p_notes: vaccinationData.notes ?? null,
    }
  );

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const getVaccinationRecords = async () => {
  const { data, error } = await supabaseAdmin
    .from("vaccination_records")
    .select(`
      *,
      farms (
        id,
        name,
        farm_code
      ),
      inventory_items (
        id,
        item_code,
        name,
        unit_of_measure
      ),
      livestock (
        id,
        animal_code,
        breed,
        sex
      ),
      livestock_flocks (
        id,
        flock_code,
        breed,
        total_quantity
      )
    `)
    .order("vaccination_date", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data;
};