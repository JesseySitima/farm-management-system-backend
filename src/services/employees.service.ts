
import { supabaseAdmin } from "../config/supabase.js";

// ==========================================
// TYPES
// ==========================================

export type EmploymentType =
  | "permanent"
  | "contract"
  | "casual"
  | "temporary";

export type EmploymentStatus =
  | "active"
  | "on_leave"
  | "suspended"
  | "terminated";

export type EmployeeStatusFilter = EmploymentStatus | "all";

export interface CreateEmployeeData {
  first_name: string;
  last_name: string;
  gender?: string | null;
  date_of_birth?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  national_id?: string | null;
  department?: string | null;
  job_title?: string | null;
  employment_type?: EmploymentType;
  employment_status?: EmploymentStatus;
  hire_date: string;
  termination_date?: string | null;
  basic_salary?: number | null;
  salary_currency?: string;
  user_id?: string | null;
  notes?: string | null;
}

export type UpdateEmployeeData = Partial<CreateEmployeeData>;

// ==========================================
// CREATE EMPLOYEE
// ==========================================

export const createEmployee = async (
  employeeData: CreateEmployeeData
) => {
  const { data, error } = await supabaseAdmin
    .from("employees")
    .insert(employeeData)
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  return data;
};

// ==========================================
// GET EMPLOYEES
// ==========================================

export const getEmployees = async (
  status: EmployeeStatusFilter = "active",
  search?: string
) => {
  let query = supabaseAdmin
    .from("employees")
    .select(`
      *,
      employee_farms (
        id,
        farm_id,
        farms (
          id,
          name,
          farm_code
        )
      ),
      employee_shops (
        id,
        shop_id,
        shops (
          id,
          name,
          shop_code
        )
      )
    `)
    .order("created_at", { ascending: false });

  if (status !== "all") {
    query = query.eq("employment_status", status);
  }

  if (search?.trim()) {
    const searchTerm = search.trim();

    query = query.or(
      `first_name.ilike.%${searchTerm}%,` +
      `last_name.ilike.%${searchTerm}%,` +
      `employee_number.ilike.%${searchTerm}%,` +
      `phone.ilike.%${searchTerm}%,` +
      `email.ilike.%${searchTerm}%`
    );
  }

  const { data, error } = await query;

  if (error) throw new Error(error.message);

  return data;
};

// ==========================================
// GET EMPLOYEE BY ID
// ==========================================

export const getEmployeeById = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("employees")
    .select(`
      *,
      employee_farms (
        id,
        farm_id,
        assigned_at,
        farms (
          id,
          name,
          farm_code,
          location,
          district
        )
      ),
      employee_shops (
        id,
        shop_id,
        assigned_at,
        shops (
          id,
          name,
          shop_code,
          location,
          district
        )
      )
    `)
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);

  return data;
};

// ==========================================
// UPDATE EMPLOYEE
// ==========================================

export const updateEmployee = async (
  id: string,
  employeeData: UpdateEmployeeData
) => {
  const { data, error } = await supabaseAdmin
    .from("employees")
    .update({
      ...employeeData,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  return data;
};

// ==========================================
// ASSIGN EMPLOYEE TO FARM
// ==========================================

export const assignEmployeeToFarm = async (
  employeeId: string,
  farmId: string,
  assignedBy?: string
) => {
  const { data, error } = await supabaseAdmin
    .from("employee_farms")
    .insert({
      employee_id: employeeId,
      farm_id: farmId,
      assigned_by: assignedBy || null,
    })
    .select(`
      *,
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

// ==========================================
// REMOVE EMPLOYEE FROM FARM
// ==========================================

export const removeEmployeeFromFarm = async (
  employeeId: string,
  farmId: string
) => {
  const { error } = await supabaseAdmin
    .from("employee_farms")
    .delete()
    .eq("employee_id", employeeId)
    .eq("farm_id", farmId);

  if (error) throw new Error(error.message);

  return true;
};

// ==========================================
// ASSIGN EMPLOYEE TO SHOP
// ==========================================

export const assignEmployeeToShop = async (
  employeeId: string,
  shopId: string,
  assignedBy?: string
) => {
  const { data, error } = await supabaseAdmin
    .from("employee_shops")
    .insert({
      employee_id: employeeId,
      shop_id: shopId,
      assigned_by: assignedBy || null,
    })
    .select(`
      *,
      shops (
        id,
        name,
        shop_code
      )
    `)
    .single();

  if (error) throw new Error(error.message);

  return data;
};

// ==========================================
// REMOVE EMPLOYEE FROM SHOP
// ==========================================

export const removeEmployeeFromShop = async (
  employeeId: string,
  shopId: string
) => {
  const { error } = await supabaseAdmin
    .from("employee_shops")
    .delete()
    .eq("employee_id", employeeId)
    .eq("shop_id", shopId);

  if (error) throw new Error(error.message);

  return true;
};
