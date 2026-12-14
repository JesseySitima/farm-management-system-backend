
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
}

export const createProductCollection = async (
  collectionData: CreateProductCollectionData
) => {
  const {
    farm_id,
    product_id,
    species_id,
    collection_date,
    quantity,
    rejected_quantity,
    quality_grade,
    notes,
  } = collectionData;

  // Validate farm
  const { data: farm, error: farmError } = await supabaseAdmin
    .from("farms")
    .select("id")
    .eq("id", farm_id)
    .eq("is_active", true)
    .single();

  if (farmError || !farm) {
    throw new Error("Farm not found or inactive");
  }

  // Validate product
  const { data: product, error: productError } = await supabaseAdmin
    .from("products")
    .select("id")
    .eq("id", product_id)
    .eq("is_active", true)
    .single();

  if (productError || !product) {
    throw new Error("Product not found or inactive");
  }

  // Validate species
  const { data: species, error: speciesError } = await supabaseAdmin
    .from("species")
    .select("id")
    .eq("id", species_id)
    .single();

  if (speciesError || !species) {
    throw new Error("Species not found");
  }

  // Validate quantities
  if (quantity <= 0) {
    throw new Error("Collection quantity must be greater than zero");
  }

  const rejectedQty = rejected_quantity ?? 0;

  if (rejectedQty < 0 || rejectedQty > quantity) {
    throw new Error(
      "Rejected quantity cannot be negative or greater than collected quantity"
    );
  }


  // Validate that the product is associated with the species
  const { data: speciesProduct, error: associationError } =
    await supabaseAdmin
      .from("species_products")
      .select("id")
      .eq("species_id", species_id)
      .eq("product_id", product_id)
      .eq("is_active", true)
      .maybeSingle();

  if (associationError) {
    throw new Error(
      `Failed to validate species-product association: ${associationError.message}`
    );
  }

  if (!speciesProduct) {
    throw new Error(
      "This product is not associated with the selected species"
    );
  }


  // Create product collection
  const { data, error } = await supabaseAdmin
    .from("product_collections")
    .insert({
      farm_id,
      product_id,
      species_id,
      collection_date:
        collection_date ?? new Date().toISOString().split("T")[0],
      quantity,
      rejected_quantity: rejectedQty,
      quality_grade: quality_grade ?? null,
      notes: notes ?? null,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  return data;
};

export const getProductCollections = async () => {
  const { data, error } = await supabaseAdmin
    .from("product_collections")
    .select(`
      *,
      farms (
        id,
        name,
        farm_code
      ),
      products (
        id,
        name,
        product_code,
        unit_of_measure
      ),
      species (
        id,
        name,
        code,
        management_type
      )
    `)
    .order("collection_date", { ascending: false });

  if (error) throw new Error(error.message);

  return data;
};
