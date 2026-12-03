
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  ArrowLeft,
  Boxes,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import ProductImageUpload from "../components/admin/ProductImageUpload";

type Product = {
  id: string;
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

type ProductForm = {
  name: string;
  category: string;
  description: string;
  price: string;
  originalPrice: string;
  image: string;
  secondImage: string;
  galleryImages: string[];
  isExclusive: boolean;
  sizes: string;
  colors: string;
  stock: string;
  isNew: boolean;
  isActive: boolean;
};

const blankForm: ProductForm = {
  name: "",
  category: "T-Shirts",
  description: "",
  price: "",
  originalPrice: "",
  image: "",
  secondImage: "",
  galleryImages: [],
  isExclusive: false,
  sizes: "S, M, L, XL",
  colors: "Black",
  stock: "0",
  isNew: false,
  isActive: true,
};

const inputClass =
  "w-full border border-[#d8cfc5] bg-white px-4 py-3 text-sm text-[#151515] outline-none transition focus:border-[#690D20]";

function formatPrice(value: number) {
  return `Rs. ${value.toLocaleString("en-PK")}`;
}

async function apiRequest(
  path: string,
  options: RequestInit = {}
) {
  const response = await fetch(path, {
    ...options,
    credentials: "same-origin",
    cache: "no-store",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const data: unknown = await response.json().catch(() => null);

  const result = data as {
    success?: boolean;
    error?: string;
    products?: Product[];
    action?: "deleted" | "deactivated";
  } | null;

  if (!response.ok || !result?.success) {
    throw new Error(result?.error ?? "Request failed");
  }

  return result;
}

export default function AdminInventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ProductForm>(blankForm);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/api/admin/inventory");
      setProducts(data.products ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load inventory"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) =>
      `${product.name} ${product.id} ${product.category}`
        .toLowerCase()
        .includes(query)
    );
  }, [products, search]);

  const stats = useMemo(
    () => ({
      total: products.length,
      active: products.filter((p) => p.isActive).length,
      lowStock: products.filter(
        (p) => p.isActive && p.stock > 0 && p.stock <= 5
      ).length,
      outOfStock: products.filter(
        (p) => p.isActive && p.stock === 0
      ).length,
    }),
    [products]
  );

  function updateForm<K extends keyof ProductForm>(
    key: K,
    value: ProductForm[K]
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function startCreate() {
    setEditingId(null);
    setForm({ ...blankForm });
    setError("");
    setMessage("");
    setFormOpen(true);
  }

  function startEdit(product: Product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      description: product.description,
      price: String(product.price),
      originalPrice:
        product.originalPrice === null
          ? ""
          : String(product.originalPrice),
      image: product.image,
      secondImage: product.secondImage,
      galleryImages: product.galleryImages ?? [],
      isExclusive: product.isExclusive ?? false,
      sizes: product.sizes.join(", "),
      colors: product.colors.join(", "),
      stock: String(product.stock),
      isNew: product.isNew,
      isActive: product.isActive,
    });
    setError("");
    setMessage("");
    setFormOpen(true);
  }

  async function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setError("");
    setMessage("");

    const payload = {
      name: form.name.trim(),
      category: form.category,
      description: form.description.trim(),
      price: Number(form.price),
      originalPrice:
        form.originalPrice.trim() === ""
          ? null
          : Number(form.originalPrice),
      image: form.image.trim(),
      secondImage: form.secondImage.trim(),
      galleryImages: form.galleryImages.filter(Boolean),
      isExclusive: form.isExclusive,
      sizes: form.sizes.split(",").map((s) => s.trim()).filter(Boolean),
      colors: form.colors.split(",").map((s) => s.trim()).filter(Boolean),
      stock: Number(form.stock),
      isNew: form.isNew,
      isActive: form.isActive,
    };

    if (
      !form.price.trim() ||
      !form.stock.trim() ||
      !Number.isSafeInteger(payload.price) ||
      !Number.isSafeInteger(payload.stock) ||
      payload.price < 0 ||
      payload.stock < 0
    ) {
      setError("Enter valid whole-number price and stock values.");
      setSaving(false);
      return;
    }

    try {
      await apiRequest(
        editingId
          ? `/api/admin/inventory/${encodeURIComponent(editingId)}`
          : "/api/admin/inventory",
        {
          method: editingId ? "PUT" : "POST",
          body: JSON.stringify(payload),
        }
      );

      setFormOpen(false);
      setMessage(editingId ? "Product updated." : "Product created.");
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(product: Product) {
  if (deletingId) return;

  const confirmed = window.confirm(
    `Delete "${product.name}"?\n\n` +
    "This action cannot be undone. Products with existing orders will be deactivated instead."
  );

  if (!confirmed) return;

  setDeletingId(product.id);
  setError("");
  setMessage("");

  try {
    const data = await apiRequest(
      `/api/admin/inventory/${encodeURIComponent(product.id)}`,
      {
        method: "DELETE",
        body: JSON.stringify({}),
      }
    );

    setMessage(
      data.action === "deactivated"
        ? "Product deactivated to protect existing order history."
        : "Product deleted successfully."
    );

    await loadProducts();
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Delete failed"
    );
  } finally {
    setDeletingId(null);
  }
}

  async function toggleVisibility(product: Product) {
    const action = product.isActive ? "deactivate" : "activate";

    if (!window.confirm(`Do you want to ${action} "${product.name}"?`)) {
      return;
    }

    setError("");
    setMessage("");

    try {
      await apiRequest(
        `/api/admin/inventory/${encodeURIComponent(product.id)}/visibility`,
        {
          method: "PATCH",
          body: JSON.stringify({ isActive: !product.isActive }),
        }
      );

      setMessage(`Product ${action}d successfully.`);
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    }
  }

  return (
    <main className="min-h-screen bg-[#F5F0E8] px-5 py-10 text-[#151515] md:px-10 lg:px-16">
      <div className="mx-auto max-w-7xl">
        <Link
          to="/admin"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#690D20]"
        >
          <ArrowLeft size={15} />
          Admin Dashboard
        </Link>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#690D20]">
              JEANYOUS / ADMIN
            </p>
            <h1 className="mt-2 font-editorial text-4xl md:text-5xl">
              Inventory Management
            </h1>
            <p className="mt-3 text-sm text-neutral-600">
              Manage products, pricing, availability and stock.
            </p>
          </div>

          <button
            type="button"
            onClick={startCreate}
            className="inline-flex items-center gap-2 bg-[#690D20] px-6 py-3 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-[#51091a]"
          >
            <Plus size={17} />
            Add Product
          </button>
        </div>

        <div className="mt-9 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            ["Total Products", stats.total],
            ["Active Products", stats.active],
            ["Low Stock", stats.lowStock],
            ["Out of Stock", stats.outOfStock],
          ].map(([label, value]) => (
            <div key={label} className="border border-[#ded4ca] bg-white p-5">
              <p className="text-xs uppercase tracking-wider text-neutral-500">
                {label}
              </p>
              <p className="mt-3 text-3xl font-semibold">{value}</p>
            </div>
          ))}
        </div>

        {message && (
          <p role="status" className="mt-6 border border-[#c9dfcf] bg-white p-4 text-sm text-green-800">
            {message}
          </p>
        )}

        {error && (
          <p role="alert" className="mt-6 border border-red-200 bg-white p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-8 border border-[#ded4ca] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ded4ca] p-5">
            <div className="flex w-full max-w-md items-center gap-3 border border-[#ded4ca] px-3">
              <Search size={18} className="text-neutral-500" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products..."
                aria-label="Search inventory"
                className="w-full bg-transparent py-3 text-sm outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => void loadProducts()}
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-neutral-500">
              Loading inventory...
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-3 p-14 text-center">
              <Boxes size={36} className="text-[#690D20]" />
              <p className="text-sm text-neutral-600">
                {search ? "No matching products." : "No products in D1 inventory yet."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-[#f8f5f1] text-xs uppercase tracking-wider text-neutral-500">
                  <tr>
                    <th className="p-4">Product</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Stock</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((product) => (
                    <tr key={product.id} className="border-t border-[#eee7df]">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt=""
                              className="h-14 w-12 bg-[#f1ebe5] object-cover"
                            />
                          ) : (
                            <div className="flex h-14 w-12 items-center justify-center bg-[#f1ebe5]">
                              <Boxes size={18} />
                            </div>
                          )}
                          <div>
                            <p className="font-semibold">{product.name}</p>
                            <p className="mt-1 max-w-[170px] truncate text-xs text-neutral-400">
                              {product.id}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">{product.category}</td>
                      <td className="p-4 font-semibold">
                        {formatPrice(product.price)}
                      </td>
                      <td className="p-4">
                        <span
                          className={
                            product.stock === 0
                              ? "font-semibold text-red-700"
                              : product.stock <= 5
                                ? "font-semibold text-amber-700"
                                : "font-semibold text-green-700"
                          }
                        >
                          {product.stock}
                        </span>
                      </td>
                      <td className="p-4">
                        {product.isActive ? "Active" : "Inactive"}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-4">
  <button
    type="button"
    disabled={deletingId !== null}
    onClick={() => startEdit(product)}
    className="font-semibold text-[#690D20] hover:underline disabled:opacity-50"
  >
    Edit
  </button>

  <button
    type="button"
    disabled={deletingId !== null}
    onClick={() => void toggleVisibility(product)}
    className="text-neutral-600 hover:underline disabled:opacity-50"
  >
    {product.isActive ? "Deactivate" : "Activate"}
  </button>

  <button
    type="button"
    disabled={deletingId !== null}
    onClick={() => void deleteProduct(product)}
    title="Delete product"
    aria-label={`Delete ${product.name}`}
    className="inline-flex items-center gap-1 rounded-md border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 transition hover:border-red-600 hover:bg-red-600 hover:text-white disabled:opacity-50"
  >
    <Trash2 size={15} />
    {deletingId === product.id ? "Deleting..." : "Delete"}
  </button>
</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {formOpen && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center bg-black/70 p-4"
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="inventory-form-title"
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto bg-[#F5F0E8] p-6 shadow-2xl md:p-9"
          >
            <div className="mb-7 flex items-center justify-between">
              <h2 id="inventory-form-title" className="font-editorial text-3xl">
                {editingId ? "Edit Product" : "Add Product"}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Close product form"
                className="p-2"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={(event) => void saveProduct(event)} className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase">
                  Product Name
                </label>
                <input
                  required
                  minLength={2}
                  maxLength={150}
                  className={inputClass}
                  value={form.name}
                  onChange={(e) => updateForm("name", e.target.value)}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase">
                  Category
                </label>
                <select
                  className={inputClass}
                  value={form.category}
                  onChange={(e) => updateForm("category", e.target.value)}
                >
                  <option>T-Shirts</option>
                  <option>Hoodies</option><option>Shirts</option><option>Jerseys</option><option>Sweatshirts</option>
                  <option>Trousers</option>
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase">
                    Price (PKR)
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    className={inputClass}
                    value={form.price}
                    onChange={(e) => updateForm("price", e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase">
                    Original Price
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    className={inputClass}
                    value={form.originalPrice}
                    onChange={(e) => updateForm("originalPrice", e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase">
                    Stock
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    className={inputClass}
                    value={form.stock}
                    onChange={(e) => updateForm("stock", e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase">
                  Description
                </label>
                <textarea
                  rows={3}
                  maxLength={5000}
                  className={inputClass}
                  value={form.description}
                  onChange={(e) => updateForm("description", e.target.value)}
                />
              </div>

              <ProductImageUpload
  label="Primary Image"
  value={form.image}
  onChange={(value) => updateForm("image", value)}
/>

<ProductImageUpload
  label="Secondary Image"
  value={form.secondImage}
  onChange={(value) => updateForm("secondImage", value)}
/>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase">
                    Sizes (comma separated)
                  </label>
                  <input
                    required
                    className={inputClass}
                    value={form.sizes}
                    onChange={(e) => updateForm("sizes", e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase">
                    Colors (comma separated)
                  </label>
                  <input
                    required
                    className={inputClass}
                    value={form.colors}
                    onChange={(e) => updateForm("colors", e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase">Additional gallery images</p>
                {form.galleryImages.map((url, i) => <div key={i}><ProductImageUpload label={`Gallery image ${i+1}`} value={url} onChange={value => updateForm("galleryImages", form.galleryImages.map((u,j)=>i===j?value:u))}/><button type="button" onClick={()=>updateForm("galleryImages",form.galleryImages.filter((_,j)=>i!==j))}>Remove image</button></div>)}
                <button type="button" disabled={form.galleryImages.length>=20} onClick={()=>updateForm("galleryImages",[...form.galleryImages,""])}>+ Add gallery image</button>
              </div>
              <div className="flex flex-wrap gap-6">
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isExclusive} onChange={e=>updateForm("isExclusive",e.target.checked)}/>Exclusive Void</label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.isNew}
                    onChange={(e) => updateForm("isNew", e.target.checked)}
                  />
                  New Arrival
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => updateForm("isActive", e.target.checked)}
                  />
                  Active Product
                </label>
              </div>

              {error && (
                <p role="alert" className="text-sm text-red-700">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-[#ded4ca] pt-6">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="border border-[#690D20] px-6 py-3 text-xs font-bold uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[#690D20] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
