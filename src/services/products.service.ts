import { supabaseAdmin } from "../config/supabase.js";

export interface CreateProductData {
  name: string;
  unit_of_measure: string;
  description?: string;
}

export type UpdateProductData = Partial<CreateProductData>;

// CREATE PRODUCT
export const createProduct = async (
  productData: CreateProductData
) => {
  const { data, error } = await supabaseAdmin
    .from("products")
    .insert({
      name: productData.name,
      unit_of_measure: productData.unit_of_measure,
      description: productData.description ?? null,
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  return data;
};

// GET ALL PRODUCTS
export const getProducts = async () => {
  const { data, error } = await supabaseAdmin
    .from("products")
    .select("*")
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);

  return data;
};

// GET PRODUCT BY ID
export const getProductById = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data;
};

// UPDATE PRODUCT
export const updateProduct = async (
  id: string,
  productData: UpdateProductData
) => {
  const { data, error } = await supabaseAdmin
    .from("products")
    .update(productData)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data;
};

// DELETE PRODUCT
export const deleteProduct = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("products")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data;
};