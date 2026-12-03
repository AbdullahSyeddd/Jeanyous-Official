
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";

import type { Product } from "../data/products";
import { fetchProducts } from "../lib/productsApi";

type Catalog = {
  products: Product[];
  ready: boolean;
  error: string;
  refresh: () => void;
};

const ProductContext = createContext<Catalog | null>(null);

export function ProductProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  const refresh = useCallback(
    () => setRevision((n) => n + 1),
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    let busy = false;

    async function load() {
      if (busy) return;
      busy = true;

      try {
        const next = await fetchProducts(controller.signal);

        if (controller.signal.aborted) return;

        setProducts((old) =>
          JSON.stringify(old) === JSON.stringify(next)
            ? old
            : next
        );

        setError("");
        setReady(true);
      } catch {
        if (!controller.signal.aborted) {
          setError("Collection unavailable. Please retry.");
        }
      } finally {
        busy = false;
      }
    }

    void load();

    const timer = window.setInterval(
      () => void load(),
      30000
    );

    const onFocus = () => void load();

    window.addEventListener("focus", onFocus);

    return () => {
      controller.abort();
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [revision]);

  return (
    <ProductContext.Provider
      value={{ products, ready, error, refresh }}
    >
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const value = useContext(ProductContext);

  if (!value) {
    throw new Error("ProductProvider is missing");
  }

  return value;
}

export function CatalogStatus() {
  const { error, refresh } = useProducts();

  return (
    <div
      role="status"
      className="mx-auto max-w-xl px-5 py-24 text-center text-noir"
    >
      <p>{error || "Loading collection..."}</p>

      {error && (
        <button
          type="button"
          onClick={refresh}
          className="mt-5 bg-burgundy px-6 py-3 text-white"
        >
          Retry
        </button>
      )}
    </div>
  );
}
