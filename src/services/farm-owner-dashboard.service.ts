
import { supabaseAdmin } from "../config/supabase.js";

const TIME_ZONE = "Africa/Blantyre";
const MONTHS_TO_DISPLAY = 12;
const RECENT_ACTIVITY_LIMIT = 10;

type DashboardActivity = {
  id: string;
  type: string;
  title: string;
  description: string;
  date: string;
  farm_id: string | null;
  farm_name: string | null;
  amount?: number;
};

const getMalawiDateParts = (date: Date) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
  };
};

const getMonthKey = (date: Date) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  return `${values.year}-${values.month}`;
};

const getMonthLabel = (date: Date) =>
  new Intl.DateTimeFormat("en", {
    timeZone: TIME_ZONE,
    month: "short",
  }).format(date);

const getMalawiDateKey = (date: Date) => {
  const parts = getMalawiDateParts(date);

  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(
    parts.day
  ).padStart(2, "0")}`;
};

const throwIfError = (results: Array<{ error: { message: string } | null }>) => {
  const failed = results.find((result) => result.error);

  if (failed?.error) {
    throw new Error(failed.error.message);
  }
};

const numberValue = (value: unknown): number => {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

// ==========================================
// FINANCIAL PERFORMANCE
// ==========================================

const buildFinancialPerformance = (
  salesData: Array<{
    sale_date: string;
    total_amount: number | string;
    status: string;
  }>
) => {
  const now = new Date();
  const currentYear = getMalawiDateParts(now).year;

  const months = Array.from({ length: MONTHS_TO_DISPLAY }, (_, index) => {
    const date = new Date(
      Date.UTC(currentYear, index, 1, 12, 0, 0)
    );

    const monthKey = `${currentYear}-${String(index + 1).padStart(2, "0")}`;

    return {
      month: getMonthLabel(date),
      month_key: monthKey,
      income: 0,
    };
  });

  const monthMap = new Map(months.map((month) => [month.month_key, month]));

  salesData
    .filter((sale) => sale.status === "completed")
    .forEach((sale) => {
      const monthKey = getMonthKey(new Date(sale.sale_date));
      const month = monthMap.get(monthKey);

      if (month) {
        month.income += numberValue(sale.total_amount);
      }
    });

  return months.map(({ month, income }) => ({
    month,
    income: Number(income.toFixed(2)),
    expenses: null,
  }));
};

// ==========================================
// LIVESTOCK DISTRIBUTION
// ==========================================

const buildLivestockDistribution = (
  livestockData: Array<{
    species_id: string;
    farm_id: string;
  }>,
  flockData: Array<{
    species_id: string;
    farm_id: string;
    total_quantity: number;
  }>,
  speciesData: Array<{
    id: string;
    name: string;
  }>
) => {
  const distribution: Record<string, number> = {};

  const speciesNames = new Map(
    speciesData.map((species) => [species.id, species.name])
  );

  livestockData.forEach((animal) => {
    const name = speciesNames.get(animal.species_id) ?? "Unknown";

    distribution[name] = (distribution[name] ?? 0) + 1;
  });

  flockData.forEach((flock) => {
    const name = speciesNames.get(flock.species_id) ?? "Unknown";

    distribution[name] =
      (distribution[name] ?? 0) + numberValue(flock.total_quantity);
  });

  return Object.entries(distribution)
    .map(([species, quantity]) => ({
      species,
      quantity,
    }))
    .sort((a, b) => b.quantity - a.quantity);
};

// ==========================================
// INVENTORY BALANCES
// ==========================================

const buildInventoryBalances = (
  movementData: Array<{
    farm_id: string;
    inventory_item_id: string;
    movement_type: string;
    quantity: number | string;
    adjustment_direction: string | null;
  }>,
  inventoryData: Array<{
    id: string;
    name: string;
    item_code: string;
    minimum_stock_level: number | string;
    is_active: boolean;
  }>
) => {
  const balances: Record<string, number> = {};

  movementData.forEach((movement) => {
    const quantity = numberValue(movement.quantity);

    let change = 0;

    if (movement.movement_type === "receipt") {
      change = quantity;
    } else if (movement.movement_type === "issue") {
      change = -quantity;
    } else if (movement.movement_type === "adjustment") {
      if (movement.adjustment_direction === "increase") {
        change = quantity;
      } else if (movement.adjustment_direction === "decrease") {
        change = -quantity;
      }
    }

    const key = `${movement.farm_id}:${movement.inventory_item_id}`;

    balances[key] = (balances[key] ?? 0) + change;
  });

  const lowStockItems = inventoryData
    .filter((item) => item.is_active)
    .flatMap((item) => {
      const minimumStock = numberValue(item.minimum_stock_level);

      const itemBalances = Object.entries(balances)
        .filter(([key]) => key.endsWith(`:${item.id}`))
        .map(([key, quantity]) => ({
          farm_id: key.split(":")[0],
          quantity,
        }));

      return itemBalances
        .filter((balance) => balance.quantity <= minimumStock)
        .map((balance) => ({
          inventory_item_id: item.id,
          item_code: item.item_code,
          item_name: item.name,
          farm_id: balance.farm_id,
          current_quantity: Number(balance.quantity.toFixed(2)),
          minimum_stock_level: minimumStock,
        }));
    });

  return {
    low_stock_items: lowStockItems,
    low_stock_count: lowStockItems.length,
    total_inventory_balances: Object.keys(balances).length,
  };
};

// ==========================================
// RECENT FARM ACTIVITIES
// ==========================================

const buildRecentActivities = (data: {
  collections: Array<{
    id: string;
    farm_id: string;
    collection_date: string;
    quantity: number | string;
  }>;
  receipts: Array<{
    id: string;
    farm_id: string;
    receipt_number: string;
    received_date: string;
  }>;
  vaccinations: Array<{
    id: string;
    farm_id: string;
    vaccination_date: string;
    animals_vaccinated: number;
  }>;
  transfers: Array<{
    id: string;
    farm_id: string;
    transfer_code: string;
    status: string;
    updated_at: string;
  }>;
  sales: Array<{
    id: string;
    sale_number: string;
    sale_date: string;
    total_amount: number | string;
    status: string;
    shop_id: string;
  }>;
  farmNames: Map<string, string>;
}) => {
  const activities: DashboardActivity[] = [];

  data.collections.forEach((item) => {
    activities.push({
      id: item.id,
      type: "collection",
      title: "Product collection recorded",
      description: `A collection of ${numberValue(item.quantity)} units was recorded`,
      date: item.collection_date,
      farm_id: item.farm_id,
      farm_name: data.farmNames.get(item.farm_id) ?? null,
    });
  });

  data.receipts.forEach((item) => {
    activities.push({
      id: item.id,
      type: "stock_receipt",
      title: "Stock received",
      description: `Stock receipt ${item.receipt_number} was recorded`,
      date: item.received_date,
      farm_id: item.farm_id,
      farm_name: data.farmNames.get(item.farm_id) ?? null,
    });
  });

  data.vaccinations.forEach((item) => {
    activities.push({
      id: item.id,
      type: "vaccination",
      title: "Vaccination recorded",
      description: `${item.animals_vaccinated} animals vaccinated`,
      date: item.vaccination_date,
      farm_id: item.farm_id,
      farm_name: data.farmNames.get(item.farm_id) ?? null,
    });
  });

  data.transfers.forEach((item) => {
    activities.push({
      id: item.id,
      type: "transfer",
      title: "Product transfer updated",
      description: `Transfer ${item.transfer_code} is ${item.status}`,
      date: item.updated_at,
      farm_id: item.farm_id,
      farm_name: data.farmNames.get(item.farm_id) ?? null,
    });
  });

  data.sales
    .filter((sale) => sale.status === "completed")
    .forEach((sale) => {
      activities.push({
        id: sale.id,
        type: "sale",
        title: "Shop sale completed",
        description: `Sale ${sale.sale_number} was completed`,
        date: sale.sale_date,
        farm_id: null,
        farm_name: null,
        amount: numberValue(sale.total_amount),
      });
    });

  return activities
    .sort(
      (a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
    )
    .slice(0, RECENT_ACTIVITY_LIMIT);
};

// ==========================================
// FARM OWNER DASHBOARD SUMMARY
// ==========================================

export const getFarmOwnerDashboardSummary = async () => {
  const [
    farms,
    activeFarms,
    users,
    activeUsers,
    shops,
    activeShops,
    livestock,
    flocks,
    suppliers,
    inventoryItems,
    products,
    collections,
    transfers,
    sales,
    vaccinations,
    species,
    stockMovements,
    roles,
    receipts,
  ] = await Promise.all([
    supabaseAdmin
      .from("farms")
      .select("id", { count: "exact", head: true }),

    supabaseAdmin
      .from("farms")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),

    supabaseAdmin
      .from("users")
      .select("id", { count: "exact", head: true }),

    supabaseAdmin
      .from("users")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),

    supabaseAdmin
      .from("shops")
      .select("id", { count: "exact", head: true }),

    supabaseAdmin
      .from("shops")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),

    supabaseAdmin
      .from("livestock")
      .select("id, farm_id, species_id")
      .eq("status", "active"),

    supabaseAdmin
      .from("livestock_flocks")
      .select("id, farm_id, species_id, total_quantity")
      .eq("status", "active"),

    supabaseAdmin
      .from("suppliers")
      .select("id", { count: "exact", head: true }),

    supabaseAdmin
      .from("inventory_items")
      .select("id, name, item_code, minimum_stock_level, is_active"),

    supabaseAdmin
      .from("products")
      .select("id", { count: "exact", head: true }),

    supabaseAdmin
      .from("product_collections")
      .select("id, farm_id, collection_date, quantity, rejected_quantity"),

    supabaseAdmin
      .from("product_transfers")
      .select("id, farm_id, transfer_code, status, updated_at"),

    supabaseAdmin
      .from("sales")
      .select("id, sale_number, total_amount, sale_date, status, shop_id"),

    supabaseAdmin
      .from("vaccination_records")
      .select(
        "id, farm_id, livestock_id, livestock_flock_id, vaccination_date, animals_vaccinated"
      ),

    supabaseAdmin
      .from("species")
      .select("id, name")
      .eq("is_active", true),

    supabaseAdmin
      .from("stock_movements")
      .select(
        "farm_id, inventory_item_id, movement_type, quantity, adjustment_direction"
      ),

    supabaseAdmin
      .from("roles")
      .select("id, name"),

    supabaseAdmin
      .from("stock_receipts")
      .select("id, farm_id, receipt_number, received_date"),
  ]);

  throwIfError([
    farms,
    activeFarms,
    users,
    activeUsers,
    shops,
    activeShops,
    livestock,
    flocks,
    suppliers,
    inventoryItems,
    products,
    collections,
    transfers,
    sales,
    vaccinations,
    species,
    stockMovements,
    roles,
    receipts,
  ]);

  const livestockData = livestock.data ?? [];
  const flockData = flocks.data ?? [];
  const collectionData = collections.data ?? [];
  const transferData = transfers.data ?? [];
  const salesData = sales.data ?? [];
  const vaccinationData = vaccinations.data ?? [];
  const speciesData = species.data ?? [];
  const inventoryData = inventoryItems.data ?? [];
  const movementData = stockMovements.data ?? [];
  const receiptData = receipts.data ?? [];

  // ------------------------------------------
  // SALES REVENUE
  // ------------------------------------------

  const completedSales = salesData.filter(
    (sale) => sale.status === "completed"
  );

  const today = new Date();
  const todayKey = getMalawiDateKey(today);
  const currentMonthKey = getMonthKey(today);

  const todaySales = completedSales.filter(
    (sale) => getMalawiDateKey(new Date(sale.sale_date)) === todayKey
  );

  const monthlySales = completedSales.filter(
    (sale) => getMonthKey(new Date(sale.sale_date)) === currentMonthKey
  );

  const totalRevenue = completedSales.reduce(
    (sum, sale) => sum + numberValue(sale.total_amount),
    0
  );

  const todayRevenue = todaySales.reduce(
    (sum, sale) => sum + numberValue(sale.total_amount),
    0
  );

  const monthlyRevenue = monthlySales.reduce(
    (sum, sale) => sum + numberValue(sale.total_amount),
    0
  );

  // ------------------------------------------
  // COLLECTIONS
  // ------------------------------------------

  const totalCollected = collectionData.reduce(
    (sum, item) => sum + numberValue(item.quantity),
    0
  );

  const totalRejected = collectionData.reduce(
    (sum, item) => sum + numberValue(item.rejected_quantity),
    0
  );

  // ------------------------------------------
  // TRANSFERS
  // ------------------------------------------

  const transferCounts = {
    total: transferData.length,
    draft: transferData.filter((item) => item.status === "draft").length,
    dispatched: transferData.filter(
      (item) => item.status === "dispatched"
    ).length,
    received: transferData.filter(
      (item) => item.status === "received"
    ).length,
    cancelled: transferData.filter(
      (item) => item.status === "cancelled"
    ).length,
  };

  // ------------------------------------------
  // LIVESTOCK
  // ------------------------------------------

  const individualAnimalCount = livestockData.length;

  const flockAnimalCount = flockData.reduce(
    (sum, flock) => sum + numberValue(flock.total_quantity),
    0
  );

  const totalAnimals = individualAnimalCount + flockAnimalCount;

  const livestockDistribution = buildLivestockDistribution(
    livestockData,
    flockData,
    speciesData
  );

  // ------------------------------------------
  // WORKFORCE
  // ------------------------------------------

  const [usersByRole, activeUsersByRole] = await Promise.all([
    supabaseAdmin.from("users").select("role_id"),

    supabaseAdmin
      .from("users")
      .select("role_id")
      .eq("is_active", true),
  ]);

  throwIfError([usersByRole, activeUsersByRole]);

  const roleNames = new Map(
    (roles.data ?? []).map((role) => [role.id, role.name])
  );

  const workforceByRole: Record<string, number> = {};

  (activeUsersByRole.data ?? []).forEach((user) => {
    const roleName = roleNames.get(user.role_id) ?? "Other";

    workforceByRole[roleName] = (workforceByRole[roleName] ?? 0) + 1;
  });

  // ------------------------------------------
  // VACCINATION ACTIVITY
  // ------------------------------------------

  const animalsVaccinated = vaccinationData.reduce(
    (sum, record) => sum + numberValue(record.animals_vaccinated),
    0
  );

  const currentYear = getMalawiDateParts(today).year;

  const vaccinationsThisYear = vaccinationData.filter((record) => {
    const year = getMalawiDateParts(
      new Date(`${record.vaccination_date}T12:00:00Z`)
    ).year;

    return year === currentYear;
  });

  const animalsVaccinatedThisYear = vaccinationsThisYear.reduce(
    (sum, record) => sum + numberValue(record.animals_vaccinated),
    0
  );

  // ------------------------------------------
  // INVENTORY
  // ------------------------------------------

  const inventorySummary = buildInventoryBalances(
    movementData,
    inventoryData
  );

  // ------------------------------------------
  // INVENTORY PURCHASES
  // ------------------------------------------

  const receiptItems = await supabaseAdmin
    .from("stock_receipt_items")
    .select("line_total");

  if (receiptItems.error) {
    throw new Error(receiptItems.error.message);
  }

  const totalInventoryPurchases = (receiptItems.data ?? []).reduce(
    (sum, item) => sum + numberValue(item.line_total),
    0
  );

  // ------------------------------------------
  // RECENT ACTIVITIES
  // ------------------------------------------

  const farmNames = new Map<string, string>();

  const farmList = await supabaseAdmin
    .from("farms")
    .select("id, name");

  if (farmList.error) {
    throw new Error(farmList.error.message);
  }

  (farmList.data ?? []).forEach((farm) => {
    farmNames.set(farm.id, farm.name);
  });

  const recentActivities = buildRecentActivities({
    collections: collectionData,
    receipts: receiptData,
    vaccinations: vaccinationData,
    transfers: transferData,
    sales: salesData,
    farmNames,
  });

  // ------------------------------------------
  // MONTHLY FINANCIAL PERFORMANCE
  // ------------------------------------------

  const financialPerformance = buildFinancialPerformance(salesData);

  // ------------------------------------------
  // RESPONSE
  // ------------------------------------------

  return {
    overview: {
      total_farms: farms.count ?? 0,
      active_farms: activeFarms.count ?? 0,

      total_users: users.count ?? 0,
      active_users: activeUsers.count ?? 0,

      total_shops: shops.count ?? 0,
      active_shops: activeShops.count ?? 0,

      total_livestock: totalAnimals,
      individual_animals: individualAnimalCount,
      flock_animals: flockAnimalCount,
      total_flocks: flockData.length,

      total_suppliers: suppliers.count ?? 0,
      total_inventory_items: inventoryItems.count ?? inventoryData.length,
      total_products: products.count ?? 0,

      total_vaccination_records: vaccinationData.length,
      total_animals_vaccinated: animalsVaccinated,
    },

    financial_performance: financialPerformance,

    financial_summary: {
      today_sales: todaySales.length,
      monthly_sales: monthlySales.length,
      total_sales: completedSales.length,

      today_revenue: Number(todayRevenue.toFixed(2)),
      monthly_revenue: Number(monthlyRevenue.toFixed(2)),
      total_revenue: Number(totalRevenue.toFixed(2)),

      total_inventory_purchases: Number(
        totalInventoryPurchases.toFixed(2)
      ),

      expenses: null,
      farm_balance: null,
      income_description: "Completed shop sales revenue",
      expense_description:
        "Inventory purchases only; total farm expenses are not yet tracked",
    },

    livestock_distribution: livestockDistribution,

    animal_health: {
      vaccination_records: vaccinationData.length,
      animals_vaccinated: animalsVaccinated,
      vaccination_records_this_year: vaccinationsThisYear.length,
      animals_vaccinated_this_year: animalsVaccinatedThisYear,
      health_status_tracking_available: false,
      message:
        "Vaccination activity is available. Current health classifications require a dedicated animal health status record.",
    },

    workforce: {
      total_users: users.count ?? 0,
      active_users: activeUsers.count ?? 0,
      inactive_users: (users.count ?? 0) - (activeUsers.count ?? 0),
      by_role: workforceByRole,
    },

    inventory: inventorySummary,

    collections: {
      total_collections: collectionData.length,
      total_quantity: Number(totalCollected.toFixed(2)),
      rejected_quantity: Number(totalRejected.toFixed(2)),
      accepted_quantity: Number(
        (totalCollected - totalRejected).toFixed(2)
      ),
    },

    transfers: transferCounts,

    sales: {
      total_sales: completedSales.length,
      today_sales: todaySales.length,
      monthly_sales: monthlySales.length,
      today_revenue: Number(todayRevenue.toFixed(2)),
      monthly_revenue: Number(monthlyRevenue.toFixed(2)),
      total_revenue: Number(totalRevenue.toFixed(2)),
    },

    recent_activities: recentActivities,

    data_availability: {
      financial_expenses: false,
      animal_health_status: false,
      livestock_valuation: false,
      workforce_tasks: false,
      workforce_leave: false,
    },
  };
};

// ==========================================
// FARM-BY-FARM OPERATIONAL STATISTICS
// ==========================================

export const getFarmOperationalStats = async () => {
  const [farms, livestock, flocks, species] = await Promise.all([
    supabaseAdmin
      .from("farms")
      .select(
        "id, name, farm_code, location, district, region, size, size_unit, is_active"
      )
      .order("created_at", { ascending: false }),

    supabaseAdmin
      .from("livestock")
      .select("id, farm_id, species_id")
      .eq("status", "active"),

    supabaseAdmin
      .from("livestock_flocks")
      .select("id, farm_id, species_id, total_quantity")
      .eq("status", "active"),

    supabaseAdmin
      .from("species")
      .select("id, name")
      .eq("is_active", true),
  ]);

  throwIfError([farms, livestock, flocks, species]);

  const farmData = farms.data ?? [];
  const livestockData = livestock.data ?? [];
  const flockData = flocks.data ?? [];
  const speciesData = species.data ?? [];

  const speciesNames = new Map(
    speciesData.map((item) => [item.id, item.name])
  );

  return farmData.map((farm) => {
    const farmLivestock = livestockData.filter(
      (animal) => animal.farm_id === farm.id
    );

    const farmFlocks = flockData.filter(
      (flock) => flock.farm_id === farm.id
    );

    const livestockBySpecies: Record<string, number> = {};

    farmLivestock.forEach((animal) => {
      const speciesName =
        speciesNames.get(animal.species_id) ?? "Unknown";

      livestockBySpecies[speciesName] =
        (livestockBySpecies[speciesName] ?? 0) + 1;
    });

    const flockAnimalsBySpecies: Record<string, number> = {};

    farmFlocks.forEach((flock) => {
      const speciesName =
        speciesNames.get(flock.species_id) ?? "Unknown";

      flockAnimalsBySpecies[speciesName] =
        (flockAnimalsBySpecies[speciesName] ?? 0) +
        numberValue(flock.total_quantity);
    });

    const combinedSpecies: Record<string, number> = {
      ...livestockBySpecies,
    };

    Object.entries(flockAnimalsBySpecies).forEach(
      ([speciesName, quantity]) => {
        combinedSpecies[speciesName] =
          (combinedSpecies[speciesName] ?? 0) + quantity;
      }
    );

    const individualAnimalCount = farmLivestock.length;

    const flockAnimalCount = farmFlocks.reduce(
      (sum, flock) => sum + numberValue(flock.total_quantity),
      0
    );

    return {
      farm,

      livestock: {
        total_animals: individualAnimalCount + flockAnimalCount,
        individual_animals: individualAnimalCount,
        flock_animals: flockAnimalCount,
        by_species: combinedSpecies,
        individual_by_species: livestockBySpecies,
        flock_animals_by_species: flockAnimalsBySpecies,
      },

      flocks: {
        total_flocks: farmFlocks.length,
        total_animals: flockAnimalCount,
      },

      total_livestock_records:
        farmLivestock.length + farmFlocks.length,
    };
  });
};
