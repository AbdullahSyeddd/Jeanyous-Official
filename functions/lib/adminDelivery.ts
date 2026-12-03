
import { Hono } from "hono";
import { getCookie } from "hono/cookie";
import type { D1Database } from "@cloudflare/workers-types";
import { getDeliverySettings } from "./delivery";

type Bindings = {
  DB: D1Database;
};

type AdminSession = {
  id: string;
  role: string;
};

const deliveryAdmin = new Hono<{
  Bindings: Bindings;
}>();

async function isAdmin(
  db: D1Database,
  token: string | undefined
): Promise<boolean> {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    return false;
  }

  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(token)
  );

  const tokenHash = Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  const session = await db.prepare(`
    SELECT customers.id, customers.role
    FROM sessions
    INNER JOIN customers
      ON customers.id = sessions.customer_id
    WHERE sessions.token_hash = ?
      AND sessions.expires_at > ?
    LIMIT 1
  `)
    .bind(tokenHash, new Date().toISOString())
    .first<AdminSession>();

  return session?.role === "admin";
}

deliveryAdmin.use("*", async (c, next) => {
  const authorized = await isAdmin(
    c.env.DB,
    getCookie(c, "jeanyous_session")
  );

  if (!authorized) {
    return c.json(
      { success: false, error: "Admin access required" },
      403
    );
  }

  c.header("Cache-Control", "no-store");

  await next();
});

deliveryAdmin.get("/delivery-settings", async (c) => {
  const settings = await getDeliverySettings(c.env.DB);

  return c.json({
    success: true,
    settings,
  });
});

deliveryAdmin.put("/delivery-settings", async (c) => {
  const origin = c.req.header("Origin");
  const expectedOrigin = new URL(c.req.url).origin;

  if (!origin || origin !== expectedOrigin) {
    return c.json(
      { success: false, error: "Invalid request origin" },
      403
    );
  }

  if (
    !(c.req.header("Content-Type") ?? "")
      .toLowerCase()
      .startsWith("application/json")
  ) {
    return c.json(
      { success: false, error: "JSON required" },
      415
    );
  }

  const body: unknown = await c.req.json().catch(() => null);

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return c.json(
      { success: false, error: "Invalid settings" },
      400
    );
  }

  const data = body as Record<string, unknown>;

  const {
    storeCity,
    withinCityFee,
    outsideCityFee,
    freeDeliveryAbove,
  } = data;

  if (
    typeof storeCity !== "string" ||
    storeCity.trim().length < 2 ||
    storeCity.trim().length > 100 ||
    !Number.isSafeInteger(withinCityFee) ||
    !Number.isSafeInteger(outsideCityFee) ||
    (withinCityFee as number) < 0 ||
    (outsideCityFee as number) < 0
  ) {
    return c.json(
      { success: false, error: "Invalid delivery settings" },
      400
    );
  }

  if (
    freeDeliveryAbove !== null &&
    freeDeliveryAbove !== undefined &&
    (
      !Number.isSafeInteger(freeDeliveryAbove) ||
      (freeDeliveryAbove as number) < 0
    )
  ) {
    return c.json(
      { success: false, error: "Invalid free delivery threshold" },
      400
    );
  }

  const threshold =
    typeof freeDeliveryAbove === "number" &&
    freeDeliveryAbove > 0
      ? freeDeliveryAbove
      : null;

  const result = await c.env.DB.prepare(`
    UPDATE delivery_settings
    SET
      store_city = ?,
      within_city_fee = ?,
      outside_city_fee = ?,
      free_delivery_above = ?,
      is_enabled = 1,
      is_configured = 1,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `)
    .bind(
      storeCity.trim(),
      withinCityFee,
      outsideCityFee,
      threshold
    )
    .run();

  if (!result.success) {
    return c.json(
      { success: false, error: "Unable to save delivery settings" },
      500
    );
  }

  const settings = await getDeliverySettings(c.env.DB);

  return c.json({
    success: true,
    settings,
  });
});

export default deliveryAdmin;
