import { Hono } from "hono";
import { getCookie } from "hono/cookie";
import type {
  D1Database,
  R2Bucket,
} from "@cloudflare/workers-types";


type Bindings = {
  DB: D1Database;
  PRODUCT_IMAGES: R2Bucket;
};

const productImages = new Hono<{
  Bindings: Bindings;
}>();

const MAX_SIZE = 5 * 1024 * 1024;

productImages.post("/upload", async (c) => {
  const token = getCookie(c, "jeanyous_session");

  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    return c.json({
      success: false,
      error: "Unauthorized",
    }, 401);
  }

  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(token)
  );

  const tokenHash = Array.from(
    new Uint8Array(hash),
    (byte) => byte.toString(16).padStart(2, "0")
  ).join("");

  const admin = await c.env.DB.prepare(`
    SELECT customers.id
    FROM sessions
    INNER JOIN customers
      ON customers.id = sessions.customer_id
    WHERE sessions.token_hash = ?
      AND sessions.expires_at > ?
      AND customers.role = 'admin'
    LIMIT 1
  `)
    .bind(tokenHash, new Date().toISOString())
    .first();

  if (!admin) {
    return c.json({
      success: false,
      error: "Admin access required",
    }, 403);
  }

  const length = Number(
    c.req.header("Content-Length") || 0
  );

  if (length > 7 * 1024 * 1024) {
    return c.json({
      success: false,
      error: "Upload too large",
    }, 413);
  }

  const body = await c.req.json().catch(() => null);

  if (
    !body ||
    typeof body.base64 !== "string" ||
    body.base64.length > Math.ceil(MAX_SIZE / 3) * 4
  ) {
    return c.json({
      success: false,
      error: "Invalid image or file too large",
    }, 400);
  }

  let bytes: Uint8Array;

  try {
    bytes = Uint8Array.from(
      atob(body.base64),
      (char) => char.charCodeAt(0)
    );
  } catch {
    return c.json({
      success: false,
      error: "Invalid image encoding",
    }, 400);
  }

  if (!bytes.length || bytes.length > MAX_SIZE) {
    return c.json({
      success: false,
      error: "Maximum image size is 5 MB",
    }, 413);
  }

  let extension = "";
  let contentType = "";

  if (
    bytes[0] === 255 &&
    bytes[1] === 216 &&
    bytes[2] === 255
  ) {
    extension = "jpg";
    contentType = "image/jpeg";
  } else if (
    [137, 80, 78, 71, 13, 10, 26, 10].every(
      (value, index) => bytes[index] === value
    )
  ) {
    extension = "png";
    contentType = "image/png";
  } else if (
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  ) {
    extension = "webp";
    contentType = "image/webp";
  } else {
    return c.json({
      success: false,
      error: "Only JPG, PNG and WebP are supported",
    }, 400);
  }

  const key = `${crypto.randomUUID()}.${extension}`;

  await c.env.PRODUCT_IMAGES.put(key, bytes, {
    httpMetadata: {
      contentType,
      cacheControl: "public, max-age=31536000, immutable",
    },
  });

  return c.json({
    success: true,
    url: `/api/images/${key}`,
  }, 201);
});

productImages.get("/:key", async (c) => {
  const key = c.req.param("key");

  if (!/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(key)) {
    return c.notFound();
  }

  const object = await c.env.PRODUCT_IMAGES.get(key);

  if (!object) {
    return c.notFound();
  }

  const buffer = await object.arrayBuffer();

  return new Response(buffer, {
    status: 200,
    headers: {
      "Content-Type":
        object.httpMetadata?.contentType ||
        "application/octet-stream",
      "Cache-Control":
        "public, max-age=31536000, immutable",
      "ETag": object.httpEtag,
      "X-Content-Type-Options": "nosniff",
    },
  });
});

export default productImages;