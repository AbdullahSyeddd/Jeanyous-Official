
import { Hono } from "hono";
import { getCookie } from "hono/cookie";
import type { D1Database } from "@cloudflare/workers-types";

type Bindings = { DB: D1Database };

const adminOrders = new Hono<{ Bindings: Bindings }>();

async function isAdmin(db: D1Database, token?: string) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return false;

  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(token)
  );

  const hash = Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  const admin = await db.prepare(`
    SELECT c.id
    FROM sessions s
    JOIN customers c ON c.id = s.customer_id
    WHERE s.token_hash = ?
      AND s.expires_at > ?
      AND c.role = 'admin'
    LIMIT 1
  `)
    .bind(hash, new Date().toISOString())
    .first();

  return Boolean(admin);
}

adminOrders.use("*", async (c, next) => {
  if (!(await isAdmin(c.env.DB, getCookie(c, "jeanyous_session")))) {
    return c.json({ success: false, error: "Forbidden" }, 403);
  }

  await next();
});

adminOrders.get("/", async (c) => {
  const result = await c.env.DB.prepare(`
    SELECT
      id, order_number, customer_name, email,
      phone, address, city, subtotal, delivery_fee,
      total, status, created_at
    FROM orders
    ORDER BY created_at DESC
    LIMIT 100
  `).all();

  return c.json({
    success: true,
    orders: result.results,
  });
});

const allowedTransitions: Record<string, string[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

adminOrders.patch("/:id/status", async (c) => {
  const origin = c.req.header("Origin");
  const requestUrl = new URL(c.req.url);

  if (
    !origin ||
    origin !== requestUrl.origin ||
    !c.req.header("content-type")?.toLowerCase().startsWith("application/json")
  ) {
    return c.json({ success: false, error: "Invalid request" }, 403);
  }

  const body = await c.req.json().catch(() => null);
  const status = body?.status;

  if (
    typeof status !== "string" ||
    !Object.values(allowedTransitions).flat().includes(status)
  ) {
    return c.json({ success: false, error: "Invalid status" }, 400);
  }

  const order = await c.env.DB.prepare(`
    SELECT status FROM orders WHERE id = ?
  `)
    .bind(c.req.param("id"))
    .first<{ status: string }>();

  if (!order) {
    return c.json({ success: false, error: "Order not found" }, 404);
  }

  if (!allowedTransitions[order.status]?.includes(status)) {
    return c.json(
      { success: false, error: "Invalid status transition" },
      409
    );
  }

  const result = await c.env.DB.prepare(`
    UPDATE orders
    SET status = ?
    WHERE id = ? AND status = ?
  `)
    .bind(status, c.req.param("id"), order.status)
    .run();

  if (result.meta.changes !== 1) {
    return c.json(
      { success: false, error: "Order was updated elsewhere" },
      409
    );
  }

  return c.json({ success: true, status });
});

export default adminOrders;
