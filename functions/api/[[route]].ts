
import { Hono } from "hono";
import { handle } from "hono/cloudflare-pages";
import { getCookie, setCookie, deleteCookie } from "hono/cookie";
import type { D1Database } from "@cloudflare/workers-types";
import deliveryAdmin from "../lib/adminDelivery";
import deliveryQuote from "../lib/deliveryQuote";
import customerOrders from "../lib/customerOrders";
import codOrders from "../lib/codOrders";
import adminOrders from "../lib/adminOrders";
import adminInventory from "../lib/adminInventory";
import productImages from "../lib/productImages";
import type { R2Bucket } from "@cloudflare/workers-types";

type Bindings = {
  DB: D1Database;
  PRODUCT_IMAGES: R2Bucket;
};

type ProductRow = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  original_price: number | null;
  image: string;
  second_image: string;
  gallery_images: string;
  is_exclusive: number;
  sizes: string;
  colors: string;
  stock: number;
  is_new: number;
};

type CustomerRow = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  password_salt: string;
  role: string;
};

type SessionCustomer = {
  id: string;
  name: string;
  email: string;
  role: string;
};

const app = new Hono<{ Bindings: Bindings }>().basePath("/api");

const encoder = new TextEncoder();
const SESSION_COOKIE = "jeanyous_session";
const SESSION_DAYS = 7;
const HASH_ITERATIONS = 310000;

function randomHex(bytes = 32): string {
  const buffer = crypto.getRandomValues(new Uint8Array(bytes));
  return Array.from(buffer, (b) => b.toString(16).padStart(2, "0")).join("");
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function sha256(value: string): Promise<string> {
  return toHex(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}

async function hashPassword(
  password: string,
  salt: string
): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const hash = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: encoder.encode(salt),
      iterations: HASH_ITERATIONS,
      hash: "SHA-256",
    },
    key,
    256
  );

  return toHex(hash);
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;

  let difference = 0;

  for (let i = 0; i < a.length; i++) {
    difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return difference === 0;
}

async function createSession(
  db: D1Database,
  customerId: string
): Promise<string> {
  const token = randomHex();
  const tokenHash = await sha256(token);
  const expiresAt = new Date(
    Date.now() + SESSION_DAYS * 86400000
  ).toISOString();

  await db.prepare(`
    INSERT INTO sessions (
      id, customer_id, token_hash, expires_at
    ) VALUES (?, ?, ?, ?)
  `)
    .bind(crypto.randomUUID(), customerId, tokenHash, expiresAt)
    .run();

  return token;
}

async function getCurrentCustomer(
  db: D1Database,
  token: string | undefined
): Promise<SessionCustomer | null> {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;

  const tokenHash = await sha256(token);

  return db.prepare(`
    SELECT
      customers.id,
      customers.name,
      customers.email,
      customers.role
    FROM sessions
    INNER JOIN customers
      ON customers.id = sessions.customer_id
    WHERE sessions.token_hash = ?
      AND sessions.expires_at > ?
    LIMIT 1
  `)
    .bind(tokenHash, new Date().toISOString())
    .first<SessionCustomer>();
}

function publicCustomer(customer: SessionCustomer) {
  return {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    role: customer.role,
  };
}

function formatProduct(product: ProductRow) {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    description: product.description,
    price: product.price,
    originalPrice: product.original_price,
    image: product.image,
    secondImage: product.second_image,
    galleryImages: JSON.parse(product.gallery_images) as string[],
    isExclusive: product.is_exclusive === 1,
    sizes: JSON.parse(product.sizes) as string[],
    colors: JSON.parse(product.colors) as string[],
    stock: product.stock,
    isNew: product.is_new === 1,
  };
}

app.onError((error, c) => {
  console.error("API error:", error.message);

  return c.json(
    { success: false, error: "Internal server error" },
    500
  );
});

app.notFound((c) =>
  c.json(
    { success: false, error: "API route not found" },
    404
  )
);

// Protect cookie-authenticated mutations from cross-origin requests.
app.use("*", async (c, next) => {
  const method = c.req.method;

  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    const origin = c.req.header("Origin");
    const expectedOrigin = new URL(c.req.url).origin;

    if (!origin || origin !== expectedOrigin) {
      return c.json(
        { success: false, error: "Invalid request origin" },
        403
      );
    }

    const contentType = c.req.header("Content-Type") ?? "";

    if (!contentType.toLowerCase().startsWith("application/json")) {
      return c.json(
        { success: false, error: "JSON content type required" },
        415
      );
    }
  }

  await next();
});

app.get("/health", async (c) => {
  try {
    const result = await c.env.DB
      .prepare("SELECT 1 AS ok")
      .first<{ ok: number }>();

    if (result?.ok !== 1) throw new Error("Database unavailable");

    return c.json({
      success: true,
      service: "jeanyous-api",
      database: "connected",
    });
  } catch {
    return c.json(
      {
        success: false,
        service: "jeanyous-api",
        database: "unavailable",
      },
      503
    );
  }
});

app.get("/products", async (c) => {
  const { results } = await c.env.DB.prepare(`
    SELECT
      id, name, category, description, price,
      original_price, image, second_image, gallery_images, is_exclusive,
      sizes, colors, stock, is_new
    FROM products
    WHERE is_active = 1
    ORDER BY created_at DESC, id ASC
    LIMIT 100
  `).all<ProductRow>();

  return c.json({
    success: true,
    products: results.map(formatProduct),
  });
});

app.get("/products/:id", async (c) => {
  const product = await c.env.DB.prepare(`
    SELECT
      id, name, category, description, price,
      original_price, image, second_image, gallery_images, is_exclusive,
      sizes, colors, stock, is_new
    FROM products
    WHERE id = ? AND is_active = 1
    LIMIT 1
  `)
    .bind(c.req.param("id"))
    .first<ProductRow>();

  if (!product) {
    return c.json(
      { success: false, error: "Product not found" },
      404
    );
  }

  return c.json({
    success: true,
    product: formatProduct(product),
  });
});

// CUSTOMER SIGNUP
app.post("/auth/signup", async (c) => {
  const body: unknown = await c.req.json().catch(() => null);

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return c.json(
      { success: false, error: "Invalid request" },
      400
    );
  }

  const data = body as Record<string, unknown>;

  if (
    typeof data.name !== "string" ||
    typeof data.email !== "string" ||
    typeof data.password !== "string"
  ) {
    return c.json(
      { success: false, error: "All fields are required" },
      400
    );
  }

  const name = data.name.trim();
  const email = data.email.trim().toLowerCase();
  const password = data.password;

  if (name.length < 2 || name.length > 100) {
    return c.json(
      { success: false, error: "Name must be 2-100 characters" },
      400
    );
  }

  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return c.json(
      { success: false, error: "Invalid email address" },
      400
    );
  }

  if (
    password.length < 12 ||
    encoder.encode(password).length > 1024
  ) {
    return c.json(
      {
        success: false,
        error: "Password must be at least 12 characters",
      },
      400
    );
  }

  const existing = await c.env.DB.prepare(
    "SELECT id FROM customers WHERE email = ?"
  )
    .bind(email)
    .first();

  if (existing) {
    return c.json(
      { success: false, error: "Email already registered" },
      409
    );
  }

  const id = crypto.randomUUID();
  const salt = randomHex(16);
  const passwordHash = await hashPassword(password, salt);

  try {
    await c.env.DB.prepare(`
      INSERT INTO customers (
        id, name, email, password_hash,
        password_salt, role
      ) VALUES (?, ?, ?, ?, ?, 'customer')
    `)
      .bind(id, name, email, passwordHash, salt)
      .run();
  } catch (error) {
    console.error("Signup insert failed:", error);

    return c.json(
      {
        success: false,
        error: "Could not create account",
      },
      409
    );
  }

  const token = await createSession(c.env.DB, id);

  setCookie(c, SESSION_COOKIE, token, {
    httpOnly: true,
    secure: new URL(c.req.url).protocol === "https:",
    sameSite: "Lax",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });

  return c.json(
    {
      success: true,
      customer: {
        id,
        name,
        email,
        role: "customer",
      },
    },
    201
  );
});

// CUSTOMER LOGIN
app.post("/auth/login", async (c) => {
  const body: unknown = await c.req.json().catch(() => null);

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return c.json(
      { success: false, error: "Invalid request" },
      400
    );
  }

  const data = body as Record<string, unknown>;

  if (
    typeof data.email !== "string" ||
    typeof data.password !== "string"
  ) {
    return c.json(
      { success: false, error: "Invalid credentials" },
      401
    );
  }

  const email = data.email.trim().toLowerCase();
  const password = data.password;

  if (
    email.length > 254 ||
    encoder.encode(password).length > 1024
  ) {
    return c.json(
      { success: false, error: "Invalid credentials" },
      401
    );
  }

  const customer = await c.env.DB.prepare(`
    SELECT
      id, name, email, password_hash,
      password_salt, role
    FROM customers
    WHERE email = ?
    LIMIT 1
  `)
    .bind(email)
    .first<CustomerRow>();

  // Use the same expensive hash operation for unknown accounts.
  const candidateHash = await hashPassword(
    password,
    customer?.password_salt ??
      "00000000000000000000000000000000"
  );

  if (
    !customer ||
    !safeEqual(candidateHash, customer.password_hash)
  ) {
    return c.json(
      { success: false, error: "Invalid credentials" },
      401
    );
  }

  const previousToken = getCookie(c, SESSION_COOKIE);

  if (previousToken) {
    await c.env.DB.prepare(
      "DELETE FROM sessions WHERE token_hash = ?"
    )
      .bind(await sha256(previousToken))
      .run();
  }

  const token = await createSession(c.env.DB, customer.id);

  setCookie(c, SESSION_COOKIE, token, {
    httpOnly: true,
    secure: new URL(c.req.url).protocol === "https:",
    sameSite: "Lax",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });

  return c.json({
    success: true,
    customer: publicCustomer(customer),
  });
});

// CURRENT CUSTOMER
app.get("/auth/me", async (c) => {
  const customer = await getCurrentCustomer(
    c.env.DB,
    getCookie(c, SESSION_COOKIE)
  );

  if (!customer) {
    return c.json(
      { success: false, error: "Not authenticated" },
      401
    );
  }

  return c.json({
    success: true,
    customer: publicCustomer(customer),
  });
});

// LOGOUT
app.post("/auth/logout", async (c) => {
  const token = getCookie(c, SESSION_COOKIE);

  if (token) {
    await c.env.DB.prepare(
      "DELETE FROM sessions WHERE token_hash = ?"
    )
      .bind(await sha256(token))
      .run();
  }

  deleteCookie(c, SESSION_COOKIE, {
    path: "/",
    secure: new URL(c.req.url).protocol === "https:",
    sameSite: "Lax",
  });

  return c.json({
    success: true,
    message: "Logged out successfully",
  });
});

app.route("/admin", deliveryAdmin);
app.route("/delivery", deliveryQuote);
app.route("/customer/orders", customerOrders);
app.route("/orders", codOrders);
app.route("/admin/orders", adminOrders);
app.route("/admin/inventory", adminInventory);
app.route("/images", productImages);

export const onRequest = handle(app);
