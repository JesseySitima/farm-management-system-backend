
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
  amount_paid?: number;
  category?: EmployeeCashAdvanceCategory;
  reason?: string | null;
  advance_date?: string;
}

export interface EmployeeCashAdvanceFilters {
  employee_id?: string;
  category?: EmployeeCashAdvanceCategory;
}

// CREATE EMPLOYEE CASH ADVANCE
export const createEmployeeCashAdvance = async (
  data: CreateEmployeeCashAdvanceData,
  createdBy: string
) => {
  const { data: advance, error } = await supabaseAdmin
    .from("employee_cash_advances")
    .insert({
      employee_id: data.employee_id,
      amount: data.amount,
      amount_paid: 0,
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

// GET EMPLOYEE CASH ADVANCES
export const getEmployeeCashAdvances = async (
  filters: EmployeeCashAdvanceFilters = {}
) => {
  let query = supabaseAdmin
    .from("employee_cash_advances")
    .select(`
      *,
      employees (
        id,
        employee_number,
        first_name,
        last_name,
        department,
        job_title
      )
    `)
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

// GET SINGLE EMPLOYEE CASH ADVANCE
export const getEmployeeCashAdvanceById = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("employee_cash_advances")
    .select(`
      *,
      employees (
        id,
        employee_number,
        first_name,
        last_name,
        department,
        job_title
      )
    `)
    .eq("id", id)
    .single();

  if (error) throw error;

  return data;
};

// UPDATE EMPLOYEE CASH ADVANCE
export const updateEmployeeCashAdvance = async (
  id: string,
  data: UpdateEmployeeCashAdvanceData
) => {
  const updateData: UpdateEmployeeCashAdvanceData = {};

  if (data.amount !== undefined) {
    updateData.amount = data.amount;
  }

  if (data.amount_paid !== undefined) {
    updateData.amount_paid = data.amount_paid;
  }

  if (data.category !== undefined) {
    updateData.category = data.category;
  }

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

// DELETE EMPLOYEE CASH ADVANCE
export const deleteEmployeeCashAdvance = async (id: string) => {
  const { error } = await supabaseAdmin
    .from("employee_cash_advances")
    .delete()
    .eq("id", id);

  if (error) throw error;

  return true;
};

// GET OVERALL CASH ADVANCE SUMMARY
export const getEmployeeCashAdvanceSummary = async () => {
  const { data, error } = await supabaseAdmin
    .from("employee_cash_advances")
    .select("employee_id, amount, amount_paid, payment_status");

  if (error) throw error;

  const advances = data || [];
  const employeeTotals = new Map<string, number>();

  for (const advance of advances) {
    const currentTotal = employeeTotals.get(advance.employee_id) || 0;

    employeeTotals.set(
      advance.employee_id,
      currentTotal + Number(advance.amount)
    );
  }

  const totalAdvances = advances.reduce(
    (total, advance) => total + Number(advance.amount),
    0
  );

  const totalPaid = advances.reduce(
    (total, advance) => total + Number(advance.amount_paid),
    0
  );

  return {
    total_advances: totalAdvances,
    total_paid: totalPaid,
    outstanding_balance: totalAdvances - totalPaid,
    total_records: advances.length,
    employees_with_advances: employeeTotals.size,
    unpaid_records: advances.filter(
      (advance) => advance.payment_status === "unpaid"
    ).length,
    partially_paid_records: advances.filter(
      (advance) => advance.payment_status === "partially_paid"
    ).length,
    paid_records: advances.filter(
      (advance) => advance.payment_status === "paid"
    ).length,
    employee_totals: Array.from(employeeTotals.entries()).map(
      ([employee_id, total_amount]) => ({
        employee_id,
        total_amount,
      })
    ),
  };
};

// GET CASH ADVANCE SUMMARY FOR ONE EMPLOYEE
export const getEmployeeCashAdvanceSummaryByEmployeeId = async (
  employeeId: string
) => {
  const { data, error } = await supabaseAdmin
    .from("employee_cash_advances")
    .select("amount, amount_paid, payment_status")
    .eq("employee_id", employeeId);

  if (error) throw error;

  const advances = data || [];

  const totalAmount = advances.reduce(
    (total, advance) => total + Number(advance.amount),
    0
  );

  const totalPaid = advances.reduce(
    (total, advance) => total + Number(advance.amount_paid),
    0
  );

  return {
    employee_id: employeeId,
    total_amount: totalAmount,
    total_paid: totalPaid,
    outstanding_balance: totalAmount - totalPaid,
    total_records: advances.length,
    unpaid_records: advances.filter(
      (advance) => advance.payment_status === "unpaid"
    ).length,
    partially_paid_records: advances.filter(
      (advance) => advance.payment_status === "partially_paid"
    ).length,
    paid_records: advances.filter(
      (advance) => advance.payment_status === "paid"
    ).length,
  };
};
