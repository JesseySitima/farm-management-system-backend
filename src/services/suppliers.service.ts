import { supabaseAdmin } from "../config/supabase.js";

export interface CreateSupplierData {
  name: string;
  contact_person?: string;
  phone?: string;
  email?: string;
  address?: string;
  description?: string;
}

export type UpdateSupplierData = Partial<CreateSupplierData>;

// CREATE SUPPLIER
export const createSupplier = async (
  supplierData: CreateSupplierData
) => {
  const { data, error } = await supabaseAdmin
    .from("suppliers")
    .insert(supplierData)
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  return data;
};

// GET ALL SUPPLIERS
export const getSuppliers = async () => {
  const { data, error } = await supabaseAdmin
    .from("suppliers")
    .select("*")
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);

  return data;
};

// GET SUPPLIER BY ID
export const getSupplierById = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("suppliers")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data;
};

// UPDATE SUPPLIER
export const updateSupplier = async (
  id: string,
  supplierData: UpdateSupplierData
) => {
  const { data, error } = await supabaseAdmin
    .from("suppliers")
    .update(supplierData)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data;
};

// DELETE SUPPLIER
export const deleteSupplier = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("suppliers")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data;
};