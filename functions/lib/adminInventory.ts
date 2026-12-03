
import { Hono } from "hono";
import { getCookie } from "hono/cookie";
import type { D1Database } from "@cloudflare/workers-types";

type Bindings = {
  DB: D1Database;
};

type InventoryRow = {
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
  is_active: number;
  created_at: string;
  updated_at: string;
};

type ProductInput = {
  name: string;
  category: string;
  description: string;
  price: number;
  originalPrice: number | null;
  image: string;
  secondImage: string;
  galleryImages: string[];
  isExclusive: boolean;
  sizes: string[];
  colors: string[];
  stock: number;
  isNew: boolean;
  isActive: boolean;
};

const inventory = new Hono<{ Bindings: Bindings }>();

const categories = ["T-Shirts", "Hoodies", "Trousers", "Shirts", "Jerseys", "Sweatshirts"];

function formatProduct(row: InventoryRow) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description,
    price: row.price,
    originalPrice: row.original_price,
    image: row.image,
    secondImage: row.second_image,
    galleryImages: JSON.parse(row.gallery_images) as string[],
    isExclusive: row.is_exclusive === 1,
    sizes: JSON.parse(row.sizes) as string[],
    colors: JSON.parse(row.colors) as string[],
    stock: row.stock,
    isNew: row.is_new === 1,
    isActive: row.is_active === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function validText(value: unknown, max: number): value is string {
  return (
    typeof value === "string" &&
    value.trim().length <= max
  );
}

function validStrings(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.length <= 20 &&
    value.every(
      (item) =>
        typeof item === "string" &&
        item.trim().length > 0 &&
        item.trim().length <= 50
    ) &&
    new Set(value.map((item) => item.trim())).size === value.length
  );
}

function validImage(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 2048) {
    return false;
  }

  if (value === "") return true;

  if (value.startsWith("/") && !value.startsWith("//")) {
    return !value.includes("\\");
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

function parseProduct(body: unknown):
  | { value: ProductInput }
  | { error: string } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Invalid product data" };
  }

  const p = body as Record<string, unknown>;

  if (!validText(p.name, 150) || p.name.trim().length < 2) {
    return { error: "Product name must be 2-150 characters" };
  }

  if (!categories.includes(String(p.category))) {
    return { error: "Invalid category" };
  }

  if (!validText(p.description, 5000)) {
    return { error: "Invalid description" };
  }

  if (
    !Number.isSafeInteger(p.price) ||
    (p.price as number) < 0 ||
    (p.price as number) > 100000000
  ) {
    return { error: "Invalid price" };
  }

  if (
    p.originalPrice !== null &&
    p.originalPrice !== undefined &&
    (!Number.isSafeInteger(p.originalPrice) ||
      (p.originalPrice as number) < (p.price as number) ||
      (p.originalPrice as number) > 100000000)
  ) {
    return { error: "Original price must be at least the sale price" };
  }

  if (
    !Number.isSafeInteger(p.stock) ||
    (p.stock as number) < 0 ||
    (p.stock as number) > 1000000
  ) {
    return { error: "Invalid stock quantity" };
  }

  if (!validImage(p.image) || !validImage(p.secondImage)) {
    return { error: "Images must use HTTPS or local paths" };
  }

  if (!Array.isArray(p.galleryImages) || p.galleryImages.length > 20 || !p.galleryImages.every(validImage) || typeof p.isExclusive !== "boolean") {
    return { error: "Invalid gallery or exclusive flag" };
  }

  if (!validStrings(p.sizes) || !validStrings(p.colors)) {
    return { error: "At least one valid size and color are required" };
  }

  if (typeof p.isNew !== "boolean" ||
      typeof p.isActive !== "boolean") {
    return { error: "Invalid product flags" };
  }

  return {
    value: {
      name: (p.name as string).trim(),
      category: p.category as string,
      description: (p.description as string).trim(),
      price: p.price as number,
      originalPrice: (p.originalPrice as number | null) ?? null,
      image: p.image as string,
      secondImage: p.secondImage as string,
      galleryImages: p.galleryImages as string[],
      isExclusive: p.isExclusive,
      sizes: (p.sizes as string[]).map((s) => s.trim()),
      colors: (p.colors as string[]).map((s) => s.trim()),
      stock: p.stock as number,
      isNew: p.isNew as boolean,
      isActive: p.isActive as boolean,
    },
  };
}

// All inventory routes require a verified admin session.
inventory.use("*", async (c, next) => {
  const token = getCookie(c, "jeanyous_session");

  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    return c.json({ success: false, error: "Unauthorized" }, 401);
  }

  const bytes = new TextEncoder().encode(token);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const tokenHash = Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  const admin = await c.env.DB.prepare(`
    SELECT customers.id
    FROM sessions
    JOIN customers ON customers.id = sessions.customer_id
    WHERE sessions.token_hash = ?
      AND sessions.expires_at > ?
      AND customers.role = 'admin'
    LIMIT 1
  `)
    .bind(tokenHash, new Date().toISOString())
    .first();

  if (!admin) {
    return c.json({ success: false, error: "Forbidden" }, 403);
  }

  await next();
});

inventory.get("/", async (c) => {
  const { results } = await c.env.DB.prepare(`
    SELECT *
    FROM products
    ORDER BY created_at DESC, id ASC
    LIMIT 500
  `).all<InventoryRow>();

  return c.json({
    success: true,
    products: results.map(formatProduct),
  });
});

inventory.post("/", async (c) => {
  const body: unknown = await c.req.json().catch(() => null);
  const parsed = parseProduct(body);

  if ("error" in parsed) {
    return c.json({ success: false, error: parsed.error }, 400);
  }

  const p = parsed.value;
  const id = crypto.randomUUID();

  await c.env.DB.prepare(`
    INSERT INTO products (
      id, name, category, description, price,
      original_price, image, second_image, gallery_images, is_exclusive,
      sizes, colors, stock, is_new, is_active
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
    .bind(
      id,
      p.name,
      p.category,
      p.description,
      p.price,
      p.originalPrice,
      p.image,
      p.secondImage,
      JSON.stringify(p.galleryImages),
      Number(p.isExclusive),
      JSON.stringify(p.sizes),
      JSON.stringify(p.colors),
      p.stock,
      Number(p.isNew),
      Number(p.isActive)
    )
    .run();

  return c.json({ success: true, id }, 201);
});

inventory.put("/:id", async (c) => {
  const id = c.req.param("id");
  const body: unknown = await c.req.json().catch(() => null);
  const parsed = parseProduct(body);

  if ("error" in parsed) {
    return c.json({ success: false, error: parsed.error }, 400);
  }

  const p = parsed.value;

  const result = await c.env.DB.prepare(`
    UPDATE products
    SET name = ?,
        category = ?,
        description = ?,
        price = ?,
        original_price = ?,
        image = ?,
        second_image = ?,
        gallery_images = ?,
        is_exclusive = ?,
        sizes = ?,
        colors = ?,
        stock = ?,
        is_new = ?,
        is_active = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `)
    .bind(
      p.name,
      p.category,
      p.description,
      p.price,
      p.originalPrice,
      p.image,
      p.secondImage,
      JSON.stringify(p.galleryImages),
      Number(p.isExclusive),
      JSON.stringify(p.sizes),
      JSON.stringify(p.colors),
      p.stock,
      Number(p.isNew),
      Number(p.isActive),
      id
    )
    .run();

  if (result.meta.changes === 0) {
    return c.json({ success: false, error: "Product not found" }, 404);
  }

  return c.json({ success: true });
});

inventory.patch("/:id/visibility", async (c) => {
  const body: unknown = await c.req.json().catch(() => null);

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    typeof (body as Record<string, unknown>).isActive !== "boolean"
  ) {
    return c.json({ success: false, error: "Invalid visibility" }, 400);
  }

  const active = (body as { isActive: boolean }).isActive;

  const result = await c.env.DB.prepare(`
    UPDATE products
    SET is_active = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `)
    .bind(Number(active), c.req.param("id"))
    .run();

  if (result.meta.changes === 0) {
    return c.json({ success: false, error: "Product not found" }, 404);
  }

  return c.json({ success: true });
});

inventory.delete("/:id", async (c) => {
  const id = c.req.param("id");

  const result = await c.env.DB.prepare(`
    DELETE FROM products
    WHERE id = ?
      AND NOT EXISTS (
        SELECT 1
        FROM order_items
        WHERE product_id = products.id
      )
  `)
    .bind(id)
    .run();

  if (result.meta.changes > 0) {
    return c.json({
      success: true,
      action: "deleted",
    });
  }

  const archived = await c.env.DB.prepare(`
    UPDATE products
    SET is_active = 0,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `)
    .bind(id)
    .run();

  if (archived.meta.changes === 0) {
    return c.json({
      success: false,
      error: "Product not found",
    }, 404);
  }

  return c.json({
    success: true,
    action: "deactivated",
  });
});

export default inventory;