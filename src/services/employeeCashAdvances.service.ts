
import { supabaseAdmin } from "../config/supabase.js";

export type EmployeeCashAdvanceCategory =
  | "cash_advance"
  | "farm_products"
  | "damaged_products"
  | "other";

export interface CreateEmployeeCashAdvanceData {
  employee_id: string;
  amount: number;
  category: EmployeeCashAdvanceCategory;
  reason?: string;
  advance_date?: string;
}

export interface UpdateEmployeeCashAdvanceData {
  amount?: number;
  category?: EmployeeCashAdvanceCategory;
  reason?: string | null;
  advance_date?: string;
}

export interface EmployeeCashAdvanceFilters {
  employee_id?: string;
  category?: EmployeeCashAdvanceCategory;
}

export const createEmployeeCashAdvance = async (
  data: CreateEmployeeCashAdvanceData,
  createdBy: string
) => {
  const { data: advance, error } = await supabaseAdmin
    .from("employee_cash_advances")
    .insert({
      employee_id: data.employee_id,
      amount: data.amount,
      category: data.category,
      reason: data.reason?.trim() || null,
      advance_date: data.advance_date || new Date().toISOString().split("T")[0],
      created_by: createdBy,
    })
    .select("*")
    .single();

  if (error) throw error;

  return advance;
};

export const getEmployeeCashAdvances = async (
  filters: EmployeeCashAdvanceFilters = {}
) => {
  let query = supabaseAdmin
    .from("employee_cash_advances")
    .select(
      `
        *,
        employees (
          id,
          employee_number,
          first_name,
          last_name,
          department,
          job_title
        )
      `
    )
    .order("advance_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (filters.employee_id) {
    query = query.eq("employee_id", filters.employee_id);
  }

  if (filters.category) {
    query = query.eq("category", filters.category);
  }

  const { data, error } = await query;

  if (error) throw error;

  return data;
};

export const getEmployeeCashAdvanceById = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("employee_cash_advances")
    .select(
      `
        *,
        employees (
          id,
          employee_number,
          first_name,
          last_name,
          department,
          job_title
        )
      `
    )
    .eq("id", id)
    .single();

  if (error) throw error;

  return data;
};

export const updateEmployeeCashAdvance = async (
  id: string,
  data: UpdateEmployeeCashAdvanceData
) => {
  const updateData: UpdateEmployeeCashAdvanceData = {};

  if (data.amount !== undefined) updateData.amount = data.amount;
  if (data.category !== undefined) updateData.category = data.category;
  if (data.reason !== undefined) {
    updateData.reason = data.reason?.trim() || null;
  }
  if (data.advance_date !== undefined) {
    updateData.advance_date = data.advance_date;
  }

  const { data: advance, error } = await supabaseAdmin
    .from("employee_cash_advances")
    .update(updateData)
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;

  return advance;
};

export const deleteEmployeeCashAdvance = async (id: string) => {
  const { error } = await supabaseAdmin
    .from("employee_cash_advances")
    .delete()
    .eq("id", id);

  if (error) throw error;

  return true;
};

export const getEmployeeCashAdvanceSummary = async () => {
  const { data, error } = await supabaseAdmin
    .from("employee_cash_advances")
    .select("employee_id, amount");

  if (error) throw error;

  const employeeTotals = new Map<string, number>();

  for (const advance of data || []) {
    const currentTotal = employeeTotals.get(advance.employee_id) || 0;

    employeeTotals.set(
      advance.employee_id,
      currentTotal + Number(advance.amount)
    );
  }

  return {
    total_advances: (data || []).reduce(
      (total, advance) => total + Number(advance.amount),
      0
    ),
    total_records: data?.length || 0,
    employees_with_advances: employeeTotals.size,
    employee_totals: Array.from(employeeTotals.entries()).map(
      ([employee_id, total_amount]) => ({
        employee_id,
        total_amount,
      })
    ),
  };
};
