
import { Hono } from "hono";
import { getCookie } from "hono/cookie";
import type { D1Database } from "@cloudflare/workers-types";
import { calculateDelivery, getDeliverySettings } from "./delivery";

type Bindings = { DB: D1Database };

type ProductRow = {
  id: string;
  name: string;
  price: number;
  stock: number;
  sizes: string;
  colors: string;
  is_active: number;
};

type OrderInput = {
  productId: string;
  quantity: number;
  size: string;
  color: string;
};

type CustomerInput = {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  instructions: string;
};

type OrderRow = {
  id: string;
  order_number: string;
  customer_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postal_code: string | null;
  subtotal: number;
  delivery_fee: number;
  total: number;
  status: string;
  created_at: string;
};

const codOrders = new Hono<{ Bindings: Bindings }>();

function errorResponse(message: string) {
  return { success: false, error: message };
}

function validText(value: unknown, min: number, max: number): value is string {
  return (
    typeof value === "string" &&
    value.trim().length >= min &&
    value.trim().length <= max
  );
}

async function getCustomerId(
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
    WHERE token_hash = ? AND expires_at > ?
    LIMIT 1
  `)
    .bind(hash, new Date().toISOString())
    .first<{ customer_id: string }>();

  return session?.customer_id ?? null;
}

function normalizeItems(value: unknown): OrderInput[] | null {
  if (!Array.isArray(value) || value.length < 1 || value.length > 30) {
    return null;
  }

  const items: OrderInput[] = [];
  const seen = new Set<string>();

  for (const raw of value) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return null;
    }

    const item = raw as Record<string, unknown>;

    if (
      !validText(item.productId, 1, 100) ||
      !Number.isSafeInteger(item.quantity) ||
      (item.quantity as number) < 1 ||
      (item.quantity as number) > 20 ||
      !validText(item.size, 1, 30) ||
      !validText(item.color, 1, 50)
    ) {
      return null;
    }

    const productId = (item.productId as string).trim();
    const size = (item.size as string).trim();
    const color = (item.color as string).trim();
    const key = JSON.stringify([productId, size, color]);

    if (seen.has(key)) return null;
    seen.add(key);

    items.push({
      productId,
      quantity: item.quantity as number,
      size,
      color,
    });
  }

  return items;
}

function parseCustomer(data: Record<string, unknown>): CustomerInput | null {
  if (
    !validText(data.name, 2, 100) ||
    !validText(data.email, 5, 254) ||
    !validText(data.phone, 10, 20) ||
    !validText(data.address, 10, 500) ||
    !validText(data.city, 2, 100)
  ) {
    return null;
  }

  const postalCode = data.postalCode ?? "";
  const instructions = data.instructions ?? "";

  if (
    typeof postalCode !== "string" ||
    postalCode.length > 20 ||
    typeof instructions !== "string" ||
    instructions.length > 500
  ) {
    return null;
  }

  const email = data.email.trim().toLowerCase();
  const phone = data.phone.trim();

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !/^(?:\+92|0)3\d{9}$/.test(phone.replace(/[\s-]/g, ""))
  ) {
    return null;
  }

  return {
    name: data.name.trim(),
    email,
    phone,
    address: data.address.trim(),
    city: data.city.trim(),
    postalCode: postalCode.trim(),
    instructions: instructions.trim(),
  };
}

function formatOrder(row: OrderRow) {
  return {
    id: row.id,
    orderNumber: row.order_number,
    customerName: row.customer_name,
    email: row.email,
    phone: row.phone,
    address: row.address,
    city: row.city,
    postalCode: row.postal_code,
    subtotal: row.subtotal,
    deliveryFee: row.delivery_fee,
    total: row.total,
    status: row.status,
    createdAt: row.created_at,
    paymentMethod: "cod",
  };
}

codOrders.post("/", async (c) => {
  const body: unknown = await c.req.json().catch(() => null);

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return c.json(errorResponse("Invalid request"), 400);
  }

  const data = body as Record<string, unknown>;
  const customer = parseCustomer(data);
  const items = normalizeItems(data.items);

  if (!customer || !items) {
    return c.json(errorResponse("Invalid customer details or cart"), 400);
  }

  if (
    typeof data.requestId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f-]{27,40}$/i.test(data.requestId)
  ) {
    return c.json(errorResponse("Valid request ID required"), 400);
  }

  if (data.paymentMethod !== "cod") {
    return c.json(errorResponse("Only COD is supported"), 400);
  }

  const db = c.env.DB;
  const settings = await getDeliverySettings(db);

  if (!settings.isConfigured || !settings.isEnabled) {
    return c.json(errorResponse("Checkout is currently unavailable"), 503);
  }

  const previous = await db.prepare(`
    SELECT order_id FROM order_requests WHERE request_id = ?
  `)
    .bind(data.requestId)
    .first<{ order_id: string }>();

  if (previous) {
    return c.json(
      errorResponse("This order request has already been submitted"),
      409
    );
  }

  const quantities = new Map<string, number>();
  const pricedItems: {
    product: ProductRow;
    item: OrderInput;
    lineTotal: number;
  }[] = [];

  let subtotal = 0;

  for (const item of items) {
    const product = await db.prepare(`
      SELECT id, name, price, stock, sizes, colors, is_active
      FROM products WHERE id = ? LIMIT 1
    `)
      .bind(item.productId)
      .first<ProductRow>();

    if (!product || product.is_active !== 1) {
      return c.json(errorResponse("A product is unavailable"), 409);
    }

    if (
      !Number.isSafeInteger(product.price) ||
      product.price < 0 ||
      !Number.isSafeInteger(product.stock)
    ) {
      return c.json(errorResponse("Invalid product data"), 500);
    }

    let sizes: unknown;
    let colors: unknown;

    try {
      sizes = JSON.parse(product.sizes);
      colors = JSON.parse(product.colors);
    } catch {
      return c.json(errorResponse("Invalid product options"), 500);
    }

    if (
      !Array.isArray(sizes) ||
      !Array.isArray(colors) ||
      !sizes.includes(item.size) ||
      !colors.includes(item.color)
    ) {
      return c.json(errorResponse("Invalid size or color"), 400);
    }

    const totalQuantity =
      (quantities.get(product.id) ?? 0) + item.quantity;

    if (totalQuantity > product.stock) {
      return c.json(errorResponse("Insufficient stock"), 409);
    }

    quantities.set(product.id, totalQuantity);

    const lineTotal = product.price * item.quantity;
    subtotal += lineTotal;

    if (!Number.isSafeInteger(lineTotal) || !Number.isSafeInteger(subtotal)) {
      return c.json(errorResponse("Invalid order total"), 400);
    }

    pricedItems.push({ product, item, lineTotal });
  }

  const deliveryFee = calculateDelivery(
    settings,
    customer.city,
    subtotal
  );

  const total = subtotal + deliveryFee;

  if (!Number.isSafeInteger(total)) {
    return c.json(errorResponse("Invalid order total"), 400);
  }

  const customerId = await getCustomerId(
    db,
    getCookie(c, "jeanyous_session")
  );

  const orderId = crypto.randomUUID();
  const orderNumber =
    "JNY-" + crypto.randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase();

  const statements = [
    db.prepare(`
      INSERT INTO orders (
        id, order_number, customer_id,
        customer_name, email, phone, address, city,
        postal_code, instructions,
        subtotal, delivery_fee, total,
        payment_method, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'cod', 'pending')
    `).bind(
      orderId,
      orderNumber,
      customerId,
      customer.name,
      customer.email,
      customer.phone,
      customer.address,
      customer.city,
      customer.postalCode || null,
      customer.instructions || null,
      subtotal,
      deliveryFee,
      total
    ),
    ...Array.from(quantities.entries()).map(([id, quantity]) =>
      db.prepare(`
        UPDATE products
        SET stock = stock - ?
        WHERE id = ? AND is_active = 1
      `).bind(quantity, id)
    ),
    ...pricedItems.map(({ product, item, lineTotal }) =>
      db.prepare(`
        INSERT INTO order_items (
          id, order_id, product_id, product_name,
          size, color, print_id, quantity,
          unit_price, line_total
        ) VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?, ?)
      `).bind(
        crypto.randomUUID(),
        orderId,
        product.id,
        product.name,
        item.size,
        item.color,
        item.quantity,
        product.price,
        lineTotal
      )
    ),
    db.prepare(`
      INSERT INTO order_requests (request_id, order_id)
      VALUES (?, ?)
    `).bind(data.requestId, orderId),
  ];

  try {
    // D1 batch executes transactionally. A failed statement rolls
    // back the order, items, and stock changes together.
    await db.batch(statements);
  } catch (error) {
    console.error("Order transaction failed:", error);

    return c.json(
      errorResponse(
        "Order could not be placed. Check stock or try again."
      ),
      409
    );
  }

  return c.json(
    {
      success: true,
      order: {
        id: orderId,
        orderNumber,
        subtotal,
        deliveryFee,
        total,
        status: "pending",
        paymentMethod: "cod",
      },
    },
    201
  );
});

codOrders.get("/:id", async (c) => {
  const customerId = await getCustomerId(
    c.env.DB,
    getCookie(c, "jeanyous_session")
  );

  if (!customerId) {
    return c.json(errorResponse("Login required"), 401);
  }

  const order = await c.env.DB.prepare(`
    SELECT
      id, order_number, customer_name, email,
      phone, address, city, postal_code,
      subtotal, delivery_fee, total, status, created_at
    FROM orders
    WHERE id = ? AND customer_id = ?
    LIMIT 1
  `)
    .bind(c.req.param("id"), customerId)
    .first<OrderRow>();

  if (!order) {
    return c.json(errorResponse("Order not found"), 404);
  }

  return c.json({
    success: true,
    order: formatOrder(order),
  });
});

export default codOrders;
