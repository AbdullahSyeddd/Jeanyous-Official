
import type { D1Database } from "@cloudflare/workers-types";

export type DeliverySettingsRow = {
  store_city: string;
  within_city_fee: number;
  outside_city_fee: number;
  free_delivery_above: number | null;
  is_enabled: number;
  is_configured: number;
};

export type DeliverySettings = {
  storeCity: string;
  withinCityFee: number;
  outsideCityFee: number;
  freeDeliveryAbove: number | null;
  isEnabled: boolean;
  isConfigured: boolean;
};

export async function getDeliverySettings(
  db: D1Database
): Promise<DeliverySettings> {
  const row = await db.prepare(`
    SELECT
      store_city,
      within_city_fee,
      outside_city_fee,
      free_delivery_above,
      is_enabled,
      is_configured
    FROM delivery_settings
    WHERE id = 1
  `).first<DeliverySettingsRow>();

  if (!row) {
    throw new Error("Delivery settings not initialized");
  }

  return {
    storeCity: row.store_city,
    withinCityFee: row.within_city_fee,
    outsideCityFee: row.outside_city_fee,
    freeDeliveryAbove:
      row.free_delivery_above !== null &&
      row.free_delivery_above > 0
        ? row.free_delivery_above
        : null,
    isEnabled: row.is_enabled === 1,
    isConfigured: row.is_configured === 1,
  };
}

export function calculateDelivery(
  settings: DeliverySettings,
  city: string,
  subtotal: number
): number {
  if (!settings.isConfigured || !settings.isEnabled) {
    throw new Error("Checkout is currently unavailable");
  }

  if (!Number.isSafeInteger(subtotal) || subtotal < 0) {
    throw new Error("Invalid order subtotal");
  }

  const normalizedCity = city.trim().toLowerCase();
  const normalizedStoreCity = settings.storeCity
    .trim()
    .toLowerCase();

  if (!normalizedCity || !normalizedStoreCity) {
    throw new Error("Delivery city is required");
  }

  if (
    settings.freeDeliveryAbove !== null &&
    settings.freeDeliveryAbove > 0 &&
    subtotal >= settings.freeDeliveryAbove
  ) {
    return 0;
  }

  const fee =
    normalizedCity === normalizedStoreCity
      ? settings.withinCityFee
      : settings.outsideCityFee;

  if (!Number.isSafeInteger(fee) || fee < 0) {
    throw new Error("Invalid delivery fee");
  }

  return fee;
}
