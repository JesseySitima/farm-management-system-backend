
import { supabaseAdmin } from "../config/supabase.js";

export interface CreateProductCollectionData {
  farm_id: string;
  product_id: string;
  species_id: string;
  collection_date?: string;
  quantity: number;
  rejected_quantity?: number;
  quality_grade?: string;
  notes?: string;

  // Optional packaging deduction
  tray_inventory_item_id?: string | null;
  trays_to_deduct?: number;
}

export const createProductCollection = async (
  collectionData: CreateProductCollectionData,
  recordedBy: string
) => {
  const {
    farm_id,
    product_id,
    species_id,
    collection_date,
    quantity,
    rejected_quantity = 0,
    quality_grade,
    notes,
    tray_inventory_item_id = null,
    trays_to_deduct = 0,
  } = collectionData;

  if (!farm_id || !product_id || !species_id) {
    throw new Error("Farm, product and species are required");
  }

  if (!recordedBy) {
    throw new Error("Recording user is required");
  }

  if (quantity <= 0) {
    throw new Error("Collection quantity must be greater than zero");
  }

  if (rejected_quantity < 0 || rejected_quantity > quantity) {
    throw new Error(
      "Rejected quantity cannot be negative or greater than collected quantity"
    );
  }

  if (trays_to_deduct < 0) {
    throw new Error("Tray deduction quantity cannot be negative");
  }

  if (trays_to_deduct > 0 && !tray_inventory_item_id) {
    throw new Error(
      "Please select a packaging inventory item for tray deduction"
    );
  }

  const { data, error } = await supabaseAdmin.rpc(
    "create_product_collection_with_packaging",
    {
      p_farm_id: farm_id,
      p_product_id: product_id,
      p_species_id: species_id,
      p_recorded_by: recordedBy,
      p_quantity: quantity,
      p_rejected_quantity: rejected_quantity,
      p_collection_date:
        collection_date ?? new Date().toISOString().split("T")[0],
      p_quality_grade: quality_grade ?? null,
      p_notes: notes ?? null,
      p_tray_inventory_item_id: tray_inventory_item_id,
      p_trays_to_deduct: trays_to_deduct,
    }
  );

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const getProductCollections = async () => {
  const { data, error } = await supabaseAdmin
    .from("product_collections")
    .select(`
      *,
      farms (id, name, farm_code),
      products (id, name, product_code, unit_of_measure),
      species (id, name, code, management_type),
      recorder:users!product_collections_recorded_by_fkey (
        id,
        first_name,
        last_name
      )
    `)
    .order("collection_date", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data;
};
