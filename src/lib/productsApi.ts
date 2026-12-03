
import type { Product } from "../data/products";

export async function fetchProducts(
  signal?: AbortSignal
): Promise<Product[]> {
  const response = await fetch("/api/products", {
    cache: "no-store",
    signal,
  });

  const data = await response.json();

  if (
    !response.ok ||
    data.success !== true ||
    !Array.isArray(data.products)
  ) {
    throw new Error("Unable to load the collection.");
  }

  return data.products.map(
    (p: Product & { originalPrice: number | null }) => {
      if (
        !p ||
        typeof p.id !== "string" ||
        typeof p.name !== "string" ||
        !["T-Shirts", "Hoodies", "Trousers", "Shirts", "Jerseys", "Sweatshirts"].includes(p.category) ||
        !Number.isSafeInteger(p.price) ||
        p.price < 0 ||
        !Number.isSafeInteger(p.stock) ||
        p.stock < 0 ||
        !Array.isArray(p.sizes) ||
        !Array.isArray(p.colors)
      ) {
        throw new Error("Invalid catalog response.");
      }

      return {
        ...p,
        originalPrice: p.originalPrice ?? undefined,
      };
    }
  );
}
