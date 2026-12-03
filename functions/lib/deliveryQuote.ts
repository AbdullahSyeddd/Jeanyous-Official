
import { Hono } from "hono";
import type { D1Database } from "@cloudflare/workers-types";

import {
  calculateDelivery,
  getDeliverySettings,
} from "./delivery";

type Bindings = {
  DB: D1Database;
};

type ProductPrice = {
  id: string;
  price: number;
  stock: number;
  sizes: string;
  colors: string;
};

type QuoteItem = {
  productId: string;
  quantity: number;
  size: string;
  color: string;
};

const deliveryQuote = new Hono<{
  Bindings: Bindings;
}>();

deliveryQuote.get("/status", async (c) => {
  const settings = await getDeliverySettings(c.env.DB);

  return c.json({
    success: true,
    checkoutEnabled:
      settings.isConfigured && settings.isEnabled,
    storeCity: settings.storeCity,
  });
});

deliveryQuote.post("/quote", async (c) => {
  const body: unknown = await c.req.json().catch(() => null);

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return c.json({
      success: false,
      error: "Invalid request",
    }, 400);
  }

  const data = body as Record<string, unknown>;

  if (
    typeof data.city !== "string" ||
    data.city.trim().length < 2 ||
    data.city.trim().length > 100 ||
    !Array.isArray(data.items) ||
    data.items.length === 0 ||
    data.items.length > 30
  ) {
    return c.json({
      success: false,
      error: "Invalid city or cart",
    }, 400);
  }

  const items: QuoteItem[] = [];
  const seen = new Set<string>();

  for (const raw of data.items) {
    if (
      !raw ||
      typeof raw !== "object" ||
      Array.isArray(raw)
    ) {
      return c.json({
        success: false,
        error: "Invalid cart item",
      }, 400);
    }

    const item = raw as Record<string, unknown>;

    if (
      typeof item.productId !== "string" ||
      item.productId.trim().length < 1 ||
      item.productId.length > 100 ||
      !Number.isSafeInteger(item.quantity) ||
      (item.quantity as number) < 1 ||
      (item.quantity as number) > 20 ||
      typeof item.size !== "string" ||
      item.size.trim().length < 1 ||
      item.size.trim().length > 30 ||
      typeof item.color !== "string" ||
      item.color.trim().length < 1 ||
      item.color.trim().length > 50
    ) {
      return c.json({
        success: false,
        error: "Invalid cart item or quantity",
      }, 400);
    }

    const productId = item.productId.trim();
    const size = item.size.trim();
    const color = item.color.trim();

    const key = JSON.stringify([
      productId,
      size,
      color,
    ]);

    if (seen.has(key)) {
      return c.json({
        success: false,
        error: "Duplicate cart item",
      }, 400);
    }

    seen.add(key);

    items.push({
      productId,
      quantity: item.quantity as number,
      size,
      color,
    });
  }

  const settings = await getDeliverySettings(c.env.DB);

  if (!settings.isConfigured || !settings.isEnabled) {
    return c.json({
      success: false,
      error: "Checkout is currently unavailable",
    }, 503);
  }

  const quantities = new Map<string, number>();
  const productCache = new Map<string, ProductPrice>();

  let subtotal = 0;

  for (const item of items) {
    let product = productCache.get(item.productId);

    if (!product) {
      const result = await c.env.DB.prepare(`
        SELECT id, price, stock, sizes, colors
        FROM products
        WHERE id = ? AND is_active = 1
        LIMIT 1
      `)
        .bind(item.productId)
        .first<ProductPrice>();

      if (!result) {
        return c.json({
          success: false,
          error: "A product is unavailable",
        }, 409);
      }

      product = result;
      productCache.set(item.productId, product);
    }

    if (
      !Number.isSafeInteger(product.price) ||
      product.price < 0 ||
      !Number.isSafeInteger(product.stock) ||
      product.stock < 0
    ) {
      return c.json({
        success: false,
        error: "Invalid inventory data",
      }, 500);
    }

    let sizes: unknown;
    let colors: unknown;

    try {
      sizes = JSON.parse(product.sizes);
      colors = JSON.parse(product.colors);
    } catch {
      return c.json({
        success: false,
        error: "Invalid product options",
      }, 500);
    }

    if (
      !Array.isArray(sizes) ||
      !Array.isArray(colors) ||
      !sizes.includes(item.size) ||
      !colors.includes(item.color)
    ) {
      return c.json({
        success: false,
        error: "Selected size or color is unavailable",
      }, 409);
    }

    const totalQuantity =
      (quantities.get(product.id) ?? 0) +
      item.quantity;

    if (totalQuantity > product.stock) {
      return c.json({
        success: false,
        error: "Insufficient stock",
      }, 409);
    }

    quantities.set(product.id, totalQuantity);

    subtotal += product.price * item.quantity;

    if (!Number.isSafeInteger(subtotal)) {
      return c.json({
        success: false,
        error: "Invalid order total",
      }, 400);
    }
  }

  const deliveryFee = calculateDelivery(
    settings,
    data.city.trim(),
    subtotal
  );

  const total = subtotal + deliveryFee;

  if (
    !Number.isSafeInteger(deliveryFee) ||
    deliveryFee < 0 ||
    !Number.isSafeInteger(total)
  ) {
    return c.json({
      success: false,
      error: "Invalid delivery calculation",
    }, 500);
  }

  return c.json({
    success: true,
    subtotal,
    deliveryFee,
    total,
    currency: "PKR",
  });
});

export default deliveryQuote;
