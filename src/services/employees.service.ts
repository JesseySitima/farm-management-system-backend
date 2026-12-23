
import bcrypt from "bcrypt";
import { randomInt } from "crypto";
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
  notes?: string | null;

  // Automatically create a login account.
  create_user?: boolean;

  // Selected role for the new login account.
  role_id?: string;
}

export type UpdateEmployeeData = Partial<CreateEmployeeData>;

// ==========================================
// CREATE EMPLOYEE
// ==========================================

export const createEmployee = async (
  employeeData: CreateEmployeeData
) => {
  const {
    create_user = false,
    role_id,
    ...employeeDetails
  } = employeeData;

  // ----------------------------------------
  // CREATE EMPLOYEE WITHOUT USER ACCOUNT
  // ----------------------------------------

  if (!create_user) {
    const { data, error } = await supabaseAdmin
      .from("employees")
      .insert(employeeDetails)
      .select("*")
      .single();

    if (error) throw new Error(error.message);

    return {
      employee: data,
      user_account: null,
    };
  }

  // ----------------------------------------
  // VALIDATE EMAIL
  // ----------------------------------------

  if (!employeeDetails.email?.trim()) {
    throw new Error(
      "An email address is required to create a user account"
    );
  }

  // ----------------------------------------
  // VALIDATE SELECTED ROLE
  // ----------------------------------------

  if (!role_id?.trim()) {
    throw new Error(
      "Please select a system role for this employee"
    );
  }

  const email = employeeDetails.email.trim().toLowerCase();

 // ----------------------------------------
// GENERATE TEMPORARY PASSWORD
// ----------------------------------------

// Generate a secure random 6-digit numeric password.
// padStart ensures passwords starting with zero remain 6 digits.
const temporaryPassword = randomInt(0, 1_000_000)
  .toString()
  .padStart(6, "0");

const passwordHash = await bcrypt.hash(
  temporaryPassword,
  12
);

  // ----------------------------------------
  // CREATE EMPLOYEE AND USER ATOMICALLY
  // ----------------------------------------

  const { data, error } = await supabaseAdmin.rpc(
    "create_employee_with_user",
    {
      p_employee: {
        ...employeeDetails,
        email,
      },
      p_user_email: email,
      p_password_hash: passwordHash,
      p_role_id: role_id,
    }
  );

  if (error) {
    throw new Error(error.message);
  }

  return {
    employee: data.employee,
    user_account: {
      id: data.user.id,
      email: data.user.email,
      role_id: data.user.role_id,
      role_name: data.user.role_name,
      temporary_password: temporaryPassword,
      must_change_password: data.user.must_change_password,
    },
  };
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
  // Prevent account-creation options from being
  // accidentally written into the employees table.
  const {
    create_user: _createUser,
    role_id: _roleId,
    ...updateData
  } = employeeData;

  const { data, error } = await supabaseAdmin
    .from("employees")
    .update({
      ...updateData,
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
