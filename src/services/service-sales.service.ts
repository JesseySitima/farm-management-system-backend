
import { supabaseAdmin } from "../config/supabase.js";

interface CreateServiceSaleItem {
  service_id: string;
  quantity: number;
  unit_price: number;
  notes?: string | null;
}

interface CreateServiceSaleData {
  farm_id: string;
  sold_by: string;
  customer_name?: string | null;
  customer_phone?: string | null;
  discount_amount?: number;
  notes?: string | null;
  items: CreateServiceSaleItem[];
}

interface GetServiceSalesFilters {
  farm_id?: string;
  status?: string;
  payment_status?: string;
  start_date?: string;
  end_date?: string;
}

const generateServiceSaleCode = () => {
  return `SS-${Date.now()}`;
};

// GET ALL SERVICE SALES
export const getAllServiceSales = async (
  filters: GetServiceSalesFilters = {}
) => {
  let query = supabaseAdmin
    .from("service_sales")
    .select(`
      *,
      farms (
        id,
        name,
        farm_code
      ),
      users (
        id,
        first_name,
        last_name
      ),
      service_sale_items (
        *,
        services (
          id,
          service_code,
          name,
          pricing_type
        )
      )
    `)
    .order("created_at", { ascending: false });

  if (filters.farm_id) {
    query = query.eq("farm_id", filters.farm_id);
  }

  if (filters.status) {
    query = query.eq("status", filters.status);
  }

  if (filters.payment_status) {
    query = query.eq("payment_status", filters.payment_status);
  }

  if (filters.start_date) {
    query = query.gte("sale_date", filters.start_date);
  }

  if (filters.end_date) {
    query = query.lte("sale_date", filters.end_date);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// GET SERVICE SALE BY ID
export const getServiceSaleById = async (id: string) => {
  const { data, error } = await supabaseAdmin
    .from("service_sales")
    .select(`
      *,
      farms (
        id,
        name,
        farm_code
      ),
      users (
        id,
        first_name,
        last_name
      ),
      service_sale_items (
        *,
        services (
          id,
          service_code,
          name,
          pricing_type
        )
      ),
      service_sale_payments (
        *,
        users (
          id,
          first_name,
          last_name
        )
      ),
      incubation_bookings (
        *
      )
    `)
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      throw new Error("Service sale not found.");
    }

    throw new Error(error.message);
  }

  return data;
};

// CREATE SERVICE SALE
export const createServiceSale = async (
  payload: CreateServiceSaleData
) => {
  if (!payload.farm_id) {
    throw new Error("Farm is required.");
  }

  if (!payload.sold_by) {
    throw new Error("Authenticated salesperson is required.");
  }

  if (!payload.items || payload.items.length === 0) {
    throw new Error("At least one service item is required.");
  }

  // Validate farm
  const { data: farm, error: farmError } = await supabaseAdmin
    .from("farms")
    .select("id, name, is_active")
    .eq("id", payload.farm_id)
    .single();

  if (farmError || !farm) {
    throw new Error("Farm not found.");
  }

  if (!farm.is_active) {
    throw new Error("Cannot create a service sale for an inactive farm.");
  }

  let subtotal = 0;

  const preparedItems = [];

  // Validate services and calculate item subtotals
  for (const item of payload.items) {
    if (!item.service_id) {
      throw new Error("Every item must have a service selected.");
    }

    if (!Number.isFinite(item.quantity) || item.quantity <= 0) {
      throw new Error("Service quantities must be greater than zero.");
    }

    if (!Number.isFinite(item.unit_price) || item.unit_price < 0) {
      throw new Error("Service prices cannot be negative.");
    }

    const { data: service, error: serviceError } =
      await supabaseAdmin
        .from("services")
        .select("id, name, is_active")
        .eq("id", item.service_id)
        .single();

    if (serviceError || !service) {
      throw new Error(`Service ${item.service_id} was not found.`);
    }

    if (!service.is_active) {
      throw new Error(`${service.name} is inactive.`);
    }

    const itemSubtotal = Number(
      (item.quantity * item.unit_price).toFixed(2)
    );

    subtotal += itemSubtotal;

    preparedItems.push({
      service_id: item.service_id,
      quantity: item.quantity,
      unit_price: item.unit_price,
      subtotal: itemSubtotal,
      notes: item.notes ?? null,
    });
  }

  subtotal = Number(subtotal.toFixed(2));

  const discountAmount = Number(
    (payload.discount_amount ?? 0).toFixed(2)
  );

  if (
    !Number.isFinite(discountAmount) ||
    discountAmount < 0 ||
    discountAmount > subtotal
  ) {
    throw new Error("Invalid discount amount.");
  }

  const totalAmount = Number(
    (subtotal - discountAmount).toFixed(2)
  );

  // Create sale header
  const { data: sale, error: saleError } = await supabaseAdmin
    .from("service_sales")
    .insert({
      service_sale_code: generateServiceSaleCode(),
      farm_id: payload.farm_id,
      sold_by: payload.sold_by,
      customer_name: payload.customer_name ?? null,
      customer_phone: payload.customer_phone ?? null,
      subtotal,
      discount_amount: discountAmount,
      total_amount: totalAmount,
      amount_paid: 0,
      payment_status: "unpaid",
      status: "pending",
      notes: payload.notes ?? null,
    })
    .select()
    .single();

  if (saleError || !sale) {
    throw new Error(
      saleError?.message ?? "Failed to create service sale."
    );
  }

  // Create sale items
  const itemsWithSaleId = preparedItems.map((item) => ({
    ...item,
    service_sale_id: sale.id,
  }));

  const { data: saleItems, error: itemsError } = await supabaseAdmin
    .from("service_sale_items")
    .insert(itemsWithSaleId)
    .select(`
      *,
      services (
        id,
        service_code,
        name,
        pricing_type
      )
    `);

  if (itemsError) {
    // Remove the sale header if its items could not be saved
    await supabaseAdmin
      .from("service_sales")
      .delete()
      .eq("id", sale.id);

    throw new Error(itemsError.message);
  }

  return {
    ...sale,
    farms: {
      id: farm.id,
      name: farm.name,
    },
    service_sale_items: saleItems,
  };
};

// CANCEL SERVICE SALE
export const cancelServiceSale = async (id: string) => {
  const { data: sale, error: fetchError } = await supabaseAdmin
    .from("service_sales")
    .select("id, status, amount_paid")
    .eq("id", id)
    .single();

  if (fetchError || !sale) {
    throw new Error("Service sale not found.");
  }

  if (sale.status === "cancelled") {
    throw new Error("This service sale is already cancelled.");
  }

  if (Number(sale.amount_paid) > 0) {
    throw new Error(
      "This sale has payments recorded. Handle refunds before cancelling it."
    );
  }

  const { data, error } = await supabaseAdmin
    .from("service_sales")
    .update({ status: "cancelled" })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};
