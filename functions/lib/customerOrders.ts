
import { Hono } from "hono";
import { getCookie } from "hono/cookie";
import type { D1Database } from "@cloudflare/workers-types";

type Bindings = { DB: D1Database };

type OrderRow = {
  id: string;
  order_number: string;
  status: string;
  subtotal: number;
  delivery_fee: number;
  total: number;
  created_at: string;
};

type OrderItemRow = {
  order_id: string;
  product_name: string;
  size: string | null;
  color: string | null;
  print_id: string | null;
  quantity: number;
  unit_price: number;
  line_total: number;
};

const customerOrders = new Hono<{ Bindings: Bindings }>();

async function currentCustomerId(
  db: D1Database,
  token: string | undefined
): Promise<string | null> {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;

  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(token)
  );

  const hash = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  const session = await db.prepare(`
    SELECT customer_id
    FROM sessions
    WHERE token_hash = ?
      AND expires_at > ?
    LIMIT 1
  `)
    .bind(hash, new Date().toISOString())
    .first<{ customer_id: string }>();

  return session?.customer_id ?? null;
}

customerOrders.get("/", async (c) => {
  const customerId = await currentCustomerId(
    c.env.DB,
    getCookie(c, "jeanyous_session")
  );

  if (!customerId) {
    return c.json(
      { success: false, error: "Login required" },
      401
    );
  }

  const { results: orders } = await c.env.DB.prepare(`
    SELECT
      id, order_number, status,
      subtotal, delivery_fee, total, created_at
    FROM orders
    WHERE customer_id = ?
    ORDER BY created_at DESC, id DESC
    LIMIT 50
  `)
    .bind(customerId)
    .all<OrderRow>();

  const { results: items } = await c.env.DB.prepare(`
    SELECT
      oi.order_id,
      oi.product_name,
      oi.size,
      oi.color,
      oi.print_id,
      oi.quantity,
      oi.unit_price,
      oi.line_total
    FROM order_items oi
    INNER JOIN orders o ON o.id = oi.order_id
    WHERE o.customer_id = ?
      AND o.id IN (
        SELECT id
        FROM orders
        WHERE customer_id = ?
        ORDER BY created_at DESC, id DESC
        LIMIT 50
      )
  `)
    .bind(customerId, customerId)
    .all<OrderItemRow>();

  return c.json({
    success: true,
    orders: orders.map((order) => ({
      id: order.id,
      orderNumber: order.order_number,
      status: order.status,
      subtotal: order.subtotal,
      deliveryFee: order.delivery_fee,
      total: order.total,
      createdAt: order.created_at,
      items: items
        .filter((item) => item.order_id === order.id)
        .map((item) => ({
          name: item.product_name,
          size: item.size,
          color: item.color,
          printId: item.print_id,
          quantity: item.quantity,
          unitPrice: item.unit_price,
          lineTotal: item.line_total,
        })),
    })),
  });
});

export default customerOrders;
