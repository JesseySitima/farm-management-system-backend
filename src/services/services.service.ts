
import { supabaseAdmin } from "../config/supabase.js";

export type ServicePricingType =
  | "fixed"
  | "per_unit"
  | "per_batch"
  | "both"
  | "custom";

export interface CreateServiceData {
  category_id?: string | null;
  service_code: string;
  name: string;
  description?: string | null;
  pricing_type: ServicePricingType;
  default_price?: number;
}

export interface UpdateServiceData {
  category_id?: string | null;
  service_code?: string;
  name?: string;
  description?: string | null;
  pricing_type?: ServicePricingType;
  default_price?: number;
  is_active?: boolean;
}

const validPricingTypes: ServicePricingType[] = [
  "fixed",
  "per_unit",
  "per_batch",
  "both",
  "custom",
];

// VALIDATE CATEGORY
const validateServiceCategory = async (
  categoryId?: string | null
) => {
  if (categoryId === undefined || categoryId === null) {
    return;
  }

  const { data, error } = await supabaseAdmin
    .from("service_categories")
    .select("id, is_active")
    .eq("id", categoryId)
    .single();

  if (error || !data) {
    throw new Error("Service category was not found");
  }

  if (!data.is_active) {
    throw new Error("Cannot assign a service to an inactive category");
  }
};

// VALIDATE PRICING
const validatePricing = (
  pricingType: ServicePricingType,
  defaultPrice: number
) => {
  if (!validPricingTypes.includes(pricingType)) {
    throw new Error("Invalid service pricing type");
  }

  if (
    typeof defaultPrice !== "number" ||
    !Number.isFinite(defaultPrice) ||
    defaultPrice < 0
  ) {
    throw new Error("Default price must be a valid non-negative number");
  }
};

// GET ALL SERVICES
export const getServices = async (
  includeInactive = false,
  categoryId?: string
) => {
  let query = supabaseAdmin
    .from("services")
    .select("*")
    .order("name", { ascending: true });

  if (!includeInactive) {
    query = query.eq("is_active", true);
  }

  if (categoryId) {
    query = query.eq("category_id", categoryId);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// GET SERVICE BY ID
export const getServiceById = async (
  serviceId: string
) => {
  const { data, error } = await supabaseAdmin
    .from("services")
    .select("*")
    .eq("id", serviceId)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// CREATE SERVICE
export const createService = async (
  serviceData: CreateServiceData
) => {
  const categoryId = serviceData.category_id ?? null;
  const defaultPrice = serviceData.default_price ?? 0;

  await validateServiceCategory(categoryId);

  validatePricing(
    serviceData.pricing_type,
    defaultPrice
  );

  const { data, error } = await supabaseAdmin
    .from("services")
    .insert({
      category_id: categoryId,
      service_code: serviceData.service_code.trim(),
      name: serviceData.name.trim(),
      description: serviceData.description?.trim() || null,
      pricing_type: serviceData.pricing_type,
      default_price: defaultPrice,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// UPDATE SERVICE
export const updateService = async (
  serviceId: string,
  serviceData: UpdateServiceData
) => {
  const updates: UpdateServiceData = {};

  if (serviceData.category_id !== undefined) {
    await validateServiceCategory(serviceData.category_id);
    updates.category_id = serviceData.category_id;
  }

  if (serviceData.service_code !== undefined) {
    updates.service_code = serviceData.service_code.trim();
  }

  if (serviceData.name !== undefined) {
    updates.name = serviceData.name.trim();
  }

  if (serviceData.description !== undefined) {
    updates.description =
      serviceData.description?.trim() || null;
  }

  if (serviceData.pricing_type !== undefined) {
    if (!validPricingTypes.includes(serviceData.pricing_type)) {
      throw new Error("Invalid service pricing type");
    }

    updates.pricing_type = serviceData.pricing_type;
  }

  if (serviceData.default_price !== undefined) {
    if (
      typeof serviceData.default_price !== "number" ||
      !Number.isFinite(serviceData.default_price) ||
      serviceData.default_price < 0
    ) {
      throw new Error("Default price must be a valid non-negative number");
    }

    updates.default_price = serviceData.default_price;
  }

  if (serviceData.is_active !== undefined) {
    updates.is_active = serviceData.is_active;
  }

  const { data, error } = await supabaseAdmin
    .from("services")
    .update(updates)
    .eq("id", serviceId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// DEACTIVATE SERVICE
export const deactivateService = async (
  serviceId: string
) => {
  return updateService(serviceId, {
    is_active: false,
  });
};

// REACTIVATE SERVICE
export const reactivateService = async (
  serviceId: string
) => {
  return updateService(serviceId, {
    is_active: true,
  });
};
