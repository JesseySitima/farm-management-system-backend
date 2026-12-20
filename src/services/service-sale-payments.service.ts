
import { supabaseAdmin } from "../config/supabase.js";

export type ServicePaymentMethod =
  | "cash"
  | "mobile_money"
  | "bank_transfer"
  | "card";

interface CreateServicePaymentData {
  service_sale_id: string;
  amount: number;
  payment_method: ServicePaymentMethod;
  payment_reference?: string | null;
  received_by: string;
  notes?: string | null;
}

// RECORD PAYMENT
export const recordServicePayment = async (
  payload: CreateServicePaymentData
) => {
  if (!payload.service_sale_id) {
    throw new Error("Service sale ID is required.");
  }

  if (!payload.received_by) {
    throw new Error("Authenticated receiving user is required.");
  }

  if (!Number.isFinite(payload.amount) || payload.amount <= 0) {
    throw new Error("Payment amount must be greater than zero.");
  }

  const validMethods: ServicePaymentMethod[] = [
    "cash",
    "mobile_money",
    "bank_transfer",
    "card",
  ];

  if (!validMethods.includes(payload.payment_method)) {
    throw new Error("Invalid payment method.");
  }

  // Check the sale
  const { data: sale, error: saleError } = await supabaseAdmin
    .from("service_sales")
    .select("id, total_amount, amount_paid, status")
    .eq("id", payload.service_sale_id)
    .single();

  if (saleError || !sale) {
    throw new Error("Service sale not found.");
  }

  if (sale.status === "cancelled") {
    throw new Error("Cannot record payment for a cancelled sale.");
  }

  const outstanding =
    Number(sale.total_amount) - Number(sale.amount_paid);

  if (outstanding <= 0) {
    throw new Error("This service sale is already fully paid.");
  }

  if (payload.amount > outstanding) {
    throw new Error(
      `Payment exceeds outstanding balance of ${outstanding.toFixed(2)}.`
    );
  }

  // Insert payment. Database trigger updates sale totals.
  const { data: payment, error: paymentError } = await supabaseAdmin
    .from("service_sale_payments")
    .insert({
      service_sale_id: payload.service_sale_id,
      amount: payload.amount,
      payment_method: payload.payment_method,
      payment_reference: payload.payment_reference ?? null,
      received_by: payload.received_by,
      notes: payload.notes ?? null,
    })
    .select()
    .single();

  if (paymentError) {
    throw new Error(paymentError.message);
  }

  return payment;
};

// GET PAYMENTS FOR A SERVICE SALE
export const getServiceSalePayments = async (
  serviceSaleId: string
) => {
  const { data, error } = await supabaseAdmin
    .from("service_sale_payments")
    .select(`
      *,
      users (
        id,
        first_name,
        last_name
      )
    `)
    .eq("service_sale_id", serviceSaleId)
    .order("paid_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// GET SINGLE PAYMENT
export const getServicePaymentById = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("service_sale_payments")
    .select(`
      *,
      service_sales (
        id,
        service_sale_code,
        total_amount,
        amount_paid,
        payment_status
      ),
      users (
        id,
        first_name,
        last_name
      )
    `)
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      throw new Error("Payment not found.");
    }

    throw new Error(error.message);
  }

  return data;
};
