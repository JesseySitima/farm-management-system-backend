
import { supabaseAdmin } from "../config/supabase.js";

export interface CreateSpeciesData {
  name: string;
  code: string;
  management_type: "individual" | "flock";
  description?: string;
  product_ids?: string[];
}

export type UpdateSpeciesData = Partial<CreateSpeciesData>;

// Helper: Retrieve species with associated products
const speciesWithProductsQuery = `
  *,
  species_products (
    id,
    is_active,
    created_at,
    products (
      id,
      name,
      product_code,
      unit_of_measure
    )
  )
`;

// Helper: Format species and return active products only
const formatSpecies = (species: any) => {
  if (!species) return null;

  const { species_products, ...speciesData } = species;

  return {
    ...speciesData,
    products: (species_products ?? [])
      .filter(
        (association: any) =>
          association.is_active && association.products
      )
      .map((association: any) => ({
        ...association.products,
        association_id: association.id,
        associated_at: association.created_at,
      })),
  };
};

// CREATE SPECIES WITH PRODUCTS
export const createSpecies = async (
  speciesData: CreateSpeciesData
) => {
  const {
    product_ids = [],
    ...species
  } = speciesData;

  const { data, error } = await supabaseAdmin.rpc(
    "create_species_with_products",
    {
      p_name: species.name,
      p_code: species.code,
      p_management_type: species.management_type,
      p_description: species.description ?? null,
      p_product_ids: product_ids,
    }
  );

  if (error) throw new Error(error.message);

  return data;
};

// GET ALL SPECIES WITH PRODUCTS
export const getSpecies = async () => {
  const { data, error } = await supabaseAdmin
    .from("species")
    .select(speciesWithProductsQuery)
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);

  return (data ?? []).map(formatSpecies);
};

// GET SPECIES BY ID WITH PRODUCTS
export const getSpeciesById = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("species")
    .select(speciesWithProductsQuery)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);

  return formatSpecies(data);
};

// UPDATE SPECIES
export const updateSpecies = async (
  id: string,
  speciesData: UpdateSpeciesData
) => {
  const {
    product_ids,
    ...speciesFields
  } = speciesData;

  // Check whether species exists
  const { data: existingSpecies, error: existingError } =
    await supabaseAdmin
      .from("species")
      .select("id")
      .eq("id", id)
      .maybeSingle();

  if (existingError) throw new Error(existingError.message);

  if (!existingSpecies) return null;

  // Update species information if fields were provided
  if (Object.keys(speciesFields).length > 0) {
    const { error: updateError } = await supabaseAdmin
      .from("species")
      .update(speciesFields)
      .eq("id", id);

    if (updateError) throw new Error(updateError.message);
  }

  // Synchronize product associations only when product_ids is provided
  if (product_ids !== undefined) {
    const uniqueProductIds = [...new Set(product_ids)];

    // Validate all selected products
    if (uniqueProductIds.length > 0) {
      const { data: products, error: productsError } =
        await supabaseAdmin
          .from("products")
          .select("id")
          .in("id", uniqueProductIds)
          .eq("is_active", true);

      if (productsError) throw new Error(productsError.message);

      if ((products ?? []).length !== uniqueProductIds.length) {
        throw new Error(
          "One or more selected products do not exist or are inactive"
        );
      }
    }

    // Get existing associations
    const { data: existingAssociations, error: associationsError } =
      await supabaseAdmin
        .from("species_products")
        .select("id, product_id, is_active")
        .eq("species_id", id);

    if (associationsError) {
      throw new Error(associationsError.message);
    }

    const existing = existingAssociations ?? [];

    // Deactivate associations that are no longer selected
    const associationsToDeactivate = existing
      .filter(
        (association) =>
          association.is_active &&
          !uniqueProductIds.includes(association.product_id)
      )
      .map((association) => association.id);

    if (associationsToDeactivate.length > 0) {
      const { error: deactivateError } = await supabaseAdmin
        .from("species_products")
        .update({ is_active: false })
        .in("id", associationsToDeactivate);

      if (deactivateError) throw new Error(deactivateError.message);
    }

    // Reactivate existing associations or create new ones
    for (const productId of uniqueProductIds) {
      const association = existing.find(
        (item) => item.product_id === productId
      );

      if (association) {
        if (!association.is_active) {
          const { error: reactivateError } = await supabaseAdmin
            .from("species_products")
            .update({ is_active: true })
            .eq("id", association.id);

          if (reactivateError) {
            throw new Error(reactivateError.message);
          }
        }
      } else {
        const { error: insertError } = await supabaseAdmin
          .from("species_products")
          .insert({
            species_id: id,
            product_id: productId,
            is_active: true,
          });

        if (insertError) throw new Error(insertError.message);
      }
    }
  }

  // Return updated species with products
  return await getSpeciesById(id);
};

// DELETE SPECIES
export const deleteSpecies = async (id: string) => {
  // Check whether species exists
  const { data: species, error: speciesError } = await supabaseAdmin
    .from("species")
    .select("id")
    .eq("id", id)
    .maybeSingle();

  if (speciesError) throw new Error(speciesError.message);

  if (!species) return null;

  // Delete species
  const { data, error } = await supabaseAdmin
    .from("species")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data;
};
