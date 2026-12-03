
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useProducts, CatalogStatus } from "../context/ProductContext";
import ProductCard from "./ProductCard";

const categories = [
  "All",
  "T-Shirts",
  "Hoodies",
  "Shirts",
  "Jerseys",
  "Sweatshirts",
  "Trousers",
] as const;

type CategoryFilter = (typeof categories)[number];

type SortOption =
  | "featured"
  | "price-low"
  | "price-high"
  | "name";

export default function ProductCatalog() {
  const { products, ready, error } = useProducts();
  const [category, setCategory] =
    useState<CategoryFilter>("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("featured");

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = products.filter((product) => {
      const matchesCategory =
        category === "All" ||
        product.category === category;

      const matchesSearch =
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });

    switch (sort) {
      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;

      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;

      case "name":
        result.sort((a, b) =>
          a.name.localeCompare(b.name),
        );
        break;
    }

    return result;
  }, [products, category, search, sort]);

  const hasActiveFilters =
    category !== "All" ||
    search.trim() !== "" ||
    sort !== "featured";

  function clearFilters() {
    setCategory("All");
    setSearch("");
    setSort("featured");
  }

  return (
    <section
      id="shop-products"
      aria-labelledby="catalog-title"
      className="mx-auto max-w-[1440px] scroll-mt-28 px-5 pb-24 md:px-12 md:pb-32 lg:px-20"
    >
      <div className="mb-12 grid gap-8 border-b border-noir/10 pb-10 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="mb-4 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-burgundy">
            <span className="h-px w-7 bg-burgundy" />
            Curated for you
          </p>

          <h2
            id="catalog-title"
            className="font-editorial text-[clamp(2.8rem,6vw,5.5rem)] leading-[1.05] tracking-[-0.045em]"
          >
            Shop the <span className="italic">Edit.</span>
          </h2>

          <p
            className="mt-5 text-sm text-noir/55"
            aria-live="polite"
          >
            Showing {filteredProducts.length} of{" "}
            {products.length} pieces
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-noir/45"
          />

          <input
            type="search"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search the collection"
            aria-label="Search products"
            className="min-h-13 w-full rounded-none border border-noir/20 bg-transparent py-3 pl-12 pr-11 text-sm text-noir outline-none transition placeholder:text-noir/40 focus:border-burgundy focus:ring-1 focus:ring-burgundy"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-noir/50 transition hover:text-burgundy"
            >
              <X size={17} />
            </button>
          )}
        </div>
      </div>

      <div className="mb-10 flex flex-col justify-between gap-6 border-b border-noir/10 pb-7 lg:flex-row lg:items-center">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Product category filters"
        >
          {categories.map((item) => {
            const selected = category === item;

            return (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                aria-pressed={selected}
                className={`min-h-11 border px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy ${
                  selected
                    ? "border-noir bg-noir text-ivory"
                    : "border-noir/15 bg-transparent text-noir/65 hover:border-noir hover:text-noir"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex min-h-11 items-center gap-2 text-xs font-medium text-burgundy underline underline-offset-4 transition hover:text-noir"
            >
              <X size={14} />
              Reset filters
            </button>
          )}

          <div className="flex items-center gap-3">
            <SlidersHorizontal
              size={17}
              aria-hidden="true"
              className="text-burgundy"
            />

            <label
              htmlFor="product-sort"
              className="text-xs font-medium text-noir/60"
            >
              Sort by
            </label>

            <select
              id="product-sort"
              value={sort}
              onChange={(event) =>
                setSort(event.target.value as SortOption)
              }
              className="min-h-11 max-w-full cursor-pointer rounded-none border border-noir/20 bg-ivory px-3 text-xs font-medium text-noir outline-none focus:border-burgundy focus:ring-1 focus:ring-burgundy"
            >
              <option value="featured">
                Featured
              </option>
              <option value="price-low">
                Price: Low to High
              </option>
              <option value="price-high">
                Price: High to Low
              </option>
              <option value="name">
                Name: A to Z
              </option>
            </select>
          </div>
        </div>
      </div>

      {!ready || error ? (
        <CatalogStatus />
      ) : filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-3 md:gap-y-14 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}
        </div>
      ) : (
        <div className="border border-noir/10 px-5 py-20 text-center md:py-28">
          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.25em] text-burgundy">
            Nothing in this edit
          </p>

          <h3 className="font-editorial text-4xl tracking-tight md:text-5xl">
            No pieces found.
          </h3>

          <p className="mx-auto mt-5 max-w-sm text-sm leading-7 text-noir/60">
            Try another search or choose a different
            category to explore the collection.
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="mt-8 inline-flex min-h-12 items-center gap-3 bg-burgundy px-7 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-noir"
          >
            View all pieces
            <ArrowUpRight size={17} />
          </button>
        </div>
      )}

      {ready && !error && filteredProducts.length > 0 && (
        <div className="mt-16 border-t border-noir/10 pt-6 text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-noir/45">
            You've reached the end of this edit
          </p>
        </div>
      )}
    </section>
  );
}
