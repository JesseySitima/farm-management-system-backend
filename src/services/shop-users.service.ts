import { supabaseAdmin } from "../config/supabase.js";

export interface AssignShopUserData {
  shop_id: string;
  user_id: string;
  assigned_by?: string;
}

// ASSIGN USER TO SHOP
export const assignShopUser = async (assignment: AssignShopUserData) => {
  // Confirm that the shop exists and is active
  const { data: shop, error: shopError } = await supabaseAdmin
    .from("shops")
    .select("id, is_active")
    .eq("id", assignment.shop_id)
    .single();

  if (shopError || !shop) {
    throw new Error("Shop not found");
  }

  if (!shop.is_active) {
    throw new Error("Cannot assign a user to an inactive shop");
  }

  // Confirm that the user exists and is active
  const { data: user, error: userError } = await supabaseAdmin
    .from("users")
    .select("id, is_active")
    .eq("id", assignment.user_id)
    .single();

  if (userError || !user) {
    throw new Error("User not found");
  }

  if (!user.is_active) {
    throw new Error("Cannot assign an inactive user to a shop");
  }

  const { data, error } = await supabaseAdmin
    .from("shop_users")
    .insert({
      shop_id: assignment.shop_id,
      user_id: assignment.user_id,
      assigned_by: assignment.assigned_by,
    })
    .select(
      `
      *,
      shop:shops(id, name, shop_code),
     user:users!shop_users_user_id_fkey(id, first_name, last_name, email)
    `,
    )
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("This user is already assigned to a shop");
    }

    throw new Error(error.message);
  }

  return data;
};

// GET ALL SHOP USER ASSIGNMENTS
export const getShopUsers = async () => {
  const { data, error } = await supabaseAdmin
    .from("shop_users")
    .select(
      `
  *,
  shop:shops(id, name, shop_code),
  user:users!shop_users_user_id_fkey(
    id,
    first_name,
    last_name,
    email,
    is_active
  )
`,
    )
    .order("assigned_at", { ascending: false });

  if (error) throw new Error(error.message);

  return data;
};

// GET USERS ASSIGNED TO A SHOP
export const getUsersByShop = async (shopId: string) => {
  const { data, error } = await supabaseAdmin
    .from("shop_users")
    .select(
      `
  *,
  user:users!shop_users_user_id_fkey(
    id,
    first_name,
    last_name,
    email,
    is_active
  )
`,
    )
    .eq("shop_id", shopId)
    .order("assigned_at", { ascending: false });

  if (error) throw new Error(error.message);

  return data;
};

// GET SHOP ASSIGNED TO A USER
export const getShopByUser = async (userId: string) => {
  const { data, error } = await supabaseAdmin
    .from("shop_users")
    .select(
      `
      *,
      shop:shops(id, name, shop_code, location, is_active)
    `,
    )
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data;
};

// REMOVE USER FROM SHOP
export const removeShopUser = async (id: string) => {
  const { error } = await supabaseAdmin
    .from("shop_users")
    .delete()
    .eq("id", id);

  if (error) throw new Error(error.message);
};
