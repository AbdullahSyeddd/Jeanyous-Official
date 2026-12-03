
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, LockKeyhole, Truck } from "lucide-react";

import {
  getCustomPrint,
  useCart,
} from "../context/CartContext";

import { formatPrice } from "../data/products";

import {
  useProducts,
  CatalogStatus,
} from "../context/ProductContext";

import {
  placeCodOrder,
  type CheckoutItem,
  type OrderResult,
} from "../lib/checkoutApi";

const cities = [
  "Lahore",
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Faisalabad",
  "Multan",
  "Peshawar",
  "Quetta",
  "Sialkot",
  "Gujranwala",
  "Other",
];

type Quote = {
  success: boolean;
  subtotal?: number;
  deliveryFee?: number;
  total?: number;
  error?: string;
};

type CheckoutStatus = {
  success: boolean;
  checkoutEnabled?: boolean;
  error?: string;
};

function toCheckoutItems(
  items: ReturnType<typeof useCart>["items"]
): CheckoutItem[] {
  return items
    .filter((item) => item.kind === "regular")
    .map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      size: item.size,
      color: item.color,
    }));
}

function validQuote(data: Quote): boolean {
  return (
    data.success === true &&
    typeof data.subtotal === "number" &&
    typeof data.deliveryFee === "number" &&
    typeof data.total === "number" &&
    Number.isSafeInteger(data.subtotal) &&
    Number.isSafeInteger(data.deliveryFee) &&
    Number.isSafeInteger(data.total) &&
    data.subtotal >= 0 &&
    data.deliveryFee >= 0 &&
    data.total === data.subtotal + data.deliveryFee
  );
}

export default function CheckoutPage() {
  const navigate = useNavigate();

  const {
    items,
    subtotal,
    cartCount,
    clearCart,
    catalogReady,
    cartNotice,
    getItemUnitPrice,
  } = useCart();

  const { products } = useProducts();

  const [city, setCity] = useState("");
  const [otherCity, setOtherCity] = useState("");
  const [checkoutEnabled, setCheckoutEnabled] = useState(false);
  const [statusLoading, setStatusLoading] = useState(true);

  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteKey, setQuoteKey] = useState("");
  const [quoteLoading, setQuoteLoading] = useState(false);

  const [placing, setPlacing] = useState(false);
  const [message, setMessage] = useState("");

  const [requestId, setRequestId] = useState(
    () => crypto.randomUUID()
  );

  const selectedCity =
    city === "Other" ? otherCity.trim() : city;

  const hasCustomItems = items.some(
    (item) => item.kind === "custom"
  );

  const checkoutItems = toCheckoutItems(items);

  const cartSignature = JSON.stringify({
    items: checkoutItems,
    subtotal,
  });

  const currentQuoteKey = JSON.stringify({
    city: selectedCity,
    cartSignature,
  });

  const currentQuote =
    quoteKey === currentQuoteKey ? quote : null;

  // Refresh checkout availability.
  useEffect(() => {
    let active = true;
    let fetching = false;

    const controller = new AbortController();

    async function loadStatus() {
      if (!active || fetching) return;

      fetching = true;

      try {
        const response = await fetch("/api/delivery/status", {
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
        });

        const data =
          (await response.json()) as CheckoutStatus;

        if (active) {
          setCheckoutEnabled(
            response.ok &&
            data.success &&
            data.checkoutEnabled === true
          );
        }
      } catch {
        if (active) {
          setCheckoutEnabled(false);
        }
      } finally {
        fetching = false;

        if (active) {
          setStatusLoading(false);
        }
      }
    }

    void loadStatus();

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadStatus();
      }
    }, 10000);

    function refreshStatus() {
      void loadStatus();
    }

    function handleVisibility() {
      if (document.visibilityState === "visible") {
        refreshStatus();
      }
    }

    window.addEventListener("focus", refreshStatus);

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    return () => {
      active = false;
      controller.abort();

      window.clearInterval(interval);

      window.removeEventListener("focus", refreshStatus);

      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };
  }, []);

  // Synchronize delivery charges with the backend.
  useEffect(() => {
    let active = true;
    let fetching = false;

    const controller = new AbortController();

    setQuote(null);
    setQuoteKey("");

    if (
      !catalogReady ||
      !checkoutEnabled ||
      hasCustomItems ||
      selectedCity.length < 2 ||
      checkoutItems.length === 0
    ) {
      setQuoteLoading(false);
      return;
    }

    async function loadQuote(initial = false) {
      if (!active || fetching) return;

      fetching = true;

      if (initial) {
        setQuoteLoading(true);
      }

      try {
        const response = await fetch("/api/delivery/quote", {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            city: selectedCity,
            items: checkoutItems,
          }),
        });

        const data = (await response.json()) as Quote;

        if (!active) return;

        setQuoteKey(currentQuoteKey);

        if (response.ok && validQuote(data)) {
          setQuote(data);
        } else {
          setQuote({
            success: false,
            error:
              data.error ||
              "Unable to calculate delivery charges.",
          });
        }
      } catch {
        if (active) {
          setQuoteKey(currentQuoteKey);

          setQuote({
            success: false,
            error:
              "Unable to calculate delivery. Retrying...",
          });
        }
      } finally {
        fetching = false;

        if (active) {
          setQuoteLoading(false);
        }
      }
    }

    void loadQuote(true);

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadQuote();
      }
    }, 10000);

    function refreshQuote() {
      void loadQuote();
    }

    function handleVisibility() {
      if (document.visibilityState === "visible") {
        refreshQuote();
      }
    }

    window.addEventListener("focus", refreshQuote);

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    return () => {
      active = false;
      controller.abort();

      window.clearInterval(interval);

      window.removeEventListener("focus", refreshQuote);

      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };

    // cartSignature represents the current checkout items.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    catalogReady,
    checkoutEnabled,
    hasCustomItems,
    selectedCity,
    cartSignature,
    currentQuoteKey,
  ]);

  const canPlace =
    catalogReady &&
    checkoutEnabled &&
    !statusLoading &&
    !hasCustomItems &&
    !quoteLoading &&
    currentQuote?.success === true &&
    currentQuote.subtotal === subtotal &&
    validQuote(currentQuote) &&
    !placing;

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!canPlace || !currentQuote) return;

    const form = new FormData(event.currentTarget);

    const details = {
      name: String(form.get("name") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      phone: String(form.get("phone") ?? "").trim(),
      address: String(form.get("address") ?? "").trim(),
      city: selectedCity,
      postalCode: String(
        form.get("postalCode") ?? ""
      ).trim(),
      instructions: String(
        form.get("instructions") ?? ""
      ).trim(),
    };

    setPlacing(true);
    setMessage("");

    try {
      // Verify the latest delivery quote before placing
      // the actual COD order.
      const response = await fetch("/api/delivery/quote", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          city: selectedCity,
          items: checkoutItems,
        }),
      });

      const latestQuote =
        (await response.json()) as Quote;

      if (!response.ok || !validQuote(latestQuote)) {
        throw new Error(
          latestQuote.error ||
          "Unable to verify the latest order total."
        );
      }

      setQuote(latestQuote);
      setQuoteKey(currentQuoteKey);

      if (
        latestQuote.subtotal !== currentQuote.subtotal ||
        latestQuote.deliveryFee !== currentQuote.deliveryFee ||
        latestQuote.total !== currentQuote.total
      ) {
        setMessage(
          "Order charges have been updated. Please review the new total and place your order again."
        );

        return;
      }

      const order: OrderResult = await placeCodOrder(
        details,
        checkoutItems,
        requestId
      );

      clearCart();

      navigate("/order-confirmation", {
        replace: true,
        state: {
          confirmedOrder: order,
          customerName: details.name,
          city: details.city,
        },
      });
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to place order. Please try again."
      );

      // Preserve requestId on uncertain failures.
    } finally {
      setPlacing(false);
    }
  }

  if (!catalogReady) {
    return <CatalogStatus />;
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-5 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight">
          YOUR BAG IS EMPTY.
        </h1>

        <p className="mt-4 text-neutral-600">
          Add something you love before checking out.
        </p>

        <Link
          to="/collections"
          className="mt-8 bg-burgundy px-8 py-4 text-xs font-bold uppercase tracking-widest text-white"
        >
          Explore Collections
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-[1200px] px-5 py-12 md:px-10 md:py-20">
      <Link
        to="/collections"
        className="inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-burgundy"
      >
        <ArrowLeft size={17} />
        Continue Shopping
      </Link>

      <div className="mt-10">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-burgundy">
          Jeanyous Official
        </p>

        <h1 className="mt-3 text-4xl font-extrabold tracking-[-0.06em] sm:text-5xl">
          CHECKOUT.
        </h1>

        <p className="mt-3 text-sm text-neutral-600">
          Complete your delivery details. No account required.
        </p>
      </div>

      <div className="mt-12 grid items-start gap-12 lg:grid-cols-[1fr_420px]">
        <form onSubmit={handleSubmit}>
          <fieldset
            disabled={placing}
            className="min-w-0 space-y-8"
          >
            {/* Contact Information */}
            <div>
              <h2 className="mb-6 text-xl font-bold">
                Contact Information
              </h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Full Name"
                  name="name"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="Your full name"
                />

                <Field
                  label="Phone Number"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  pattern="(?:\+92|0)3[0-9]{9}"
                  title="Example: 03001234567"
                  placeholder="03001234567"
                />
              </div>

              <div className="mt-5">
                <Field
                  label="Email Address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  placeholder="you@example.com"
                />
              </div>
            </div>

            {/* Delivery Address */}
            <div>
              <h2 className="mb-6 text-xl font-bold">
                Delivery Address
              </h2>

              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="checkout-address"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Complete Address
                  </label>

                  <textarea
                    id="checkout-address"
                    name="address"
                    autoComplete="street-address"
                    required
                    minLength={10}
                    maxLength={500}
                    rows={3}
                    placeholder="House number, street, area"
                    className="w-full resize-y border border-burgundy/20 bg-transparent px-4 py-3 outline-offset-2 focus:border-burgundy"
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="checkout-city"
                      className="mb-2 block text-sm font-semibold"
                    >
                      City
                    </label>

                    <select
                      id="checkout-city"
                      required
                      value={city}
                      onChange={(event) => {
                        setCity(event.target.value);
                        setMessage("");
                        setRequestId(crypto.randomUUID());
                      }}
                      className="min-h-13 w-full border border-burgundy/20 bg-ivory px-4 py-3 outline-offset-2 focus:border-burgundy"
                    >
                      <option value="" disabled>
                        Select your city
                      </option>

                      {cities.map((value) => (
                        <option key={value} value={value}>
                          {value}
                        </option>
                      ))}
                    </select>
                  </div>

                  <Field
                    label="Postal Code (Optional)"
                    name="postalCode"
                    autoComplete="postal-code"
                    inputMode="numeric"
                    pattern="[0-9]{5}"
                    placeholder="54000"
                  />
                </div>

                {city === "Other" && (
                  <div>
                    <label
                      htmlFor="other-city"
                      className="mb-2 block text-sm font-semibold"
                    >
                      Enter Your City
                    </label>

                    <input
                      id="other-city"
                      required
                      minLength={2}
                      maxLength={100}
                      value={otherCity}
                      onChange={(event) => {
                        setOtherCity(event.target.value);
                        setMessage("");
                        setRequestId(crypto.randomUUID());
                      }}
                      className="min-h-13 w-full border border-burgundy/20 bg-transparent px-4 py-3"
                    />
                  </div>
                )}

                <Field
                  label="Additional Instructions (Optional)"
                  name="instructions"
                  maxLength={500}
                  placeholder="Landmark or delivery instructions"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <h2 className="mb-5 text-xl font-bold">
                Payment Method
              </h2>

              <div className="flex items-center gap-4 border border-burgundy bg-burgundy/5 p-5">
                <input
                  type="radio"
                  checked
                  readOnly
                  aria-label="Cash on Delivery"
                  className="accent-burgundy"
                />

                <div className="flex-1">
                  <p className="text-sm font-bold">
                    Cash on Delivery
                  </p>

                  <p className="mt-1 text-xs text-neutral-600">
                    Pay when your order arrives.
                  </p>
                </div>

                <Truck
                  className="text-burgundy"
                  size={23}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!canPlace}
              className="flex w-full items-center justify-center gap-3 bg-burgundy px-6 py-4 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-[#5f080f] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LockKeyhole size={17} />

              {placing
                ? "Verifying & Placing Order..."
                : "Place COD Order"}
            </button>

            <p
              role="status"
              aria-live="polite"
              className="text-sm leading-6 text-burgundy"
            >
              {message ||
                (hasCustomItems
                  ? "Custom T-shirt ordering is not available yet. Remove custom items to continue."
                  : !statusLoading && !checkoutEnabled
                    ? "Checkout is temporarily unavailable."
                    : currentQuote?.error ?? "")}
            </p>
          </fieldset>
        </form>

        {/* Order Summary */}
        <aside className="border border-burgundy/15 bg-[#F5EBDD] p-6 sm:p-8 lg:sticky lg:top-28">
          <h2 className="text-xl font-extrabold">
            ORDER SUMMARY
          </h2>

          {cartNotice && (
            <p
              role="status"
              className="mt-3 text-xs text-burgundy"
            >
              {cartNotice}
            </p>
          )}

          <p className="mt-1 text-xs text-neutral-500">
            {cartCount} {cartCount === 1 ? "item" : "items"}
          </p>

          <div className="mt-7 space-y-5">
            {items.map((item) => {
              const product = products.find(
                (entry) => entry.id === item.productId
              );

              const isCustom = item.kind === "custom";

              const name = isCustom
                ? "Signature Custom Tee"
                : product?.name ?? "Product";

              return (
                <div
                  key={item.key}
                  className="flex gap-4 border-b border-burgundy/10 pb-5"
                >
                  {product ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-20 w-16 shrink-0 object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-16 shrink-0 items-center justify-center bg-burgundy/10 text-xs font-bold text-burgundy">
                      J.
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold">
                      {name}
                    </p>

                    <p className="mt-1 text-xs text-neutral-600">
                      {item.size} / {item.color}
                    </p>

                    {isCustom && (
                      <p className="mt-1 text-xs text-neutral-600">
                        {getCustomPrint(item.printId)?.name}
                      </p>
                    )}

                    <p className="mt-2 text-xs text-neutral-600">
                      Qty: {item.quantity}
                    </p>
                  </div>

                  <span className="shrink-0 text-sm font-bold text-burgundy">
                    {formatPrice(
                      getItemUnitPrice(item) * item.quantity
                    )}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-6 space-y-4 text-sm">
            <div className="flex justify-between gap-4">
              <span>Subtotal</span>

              <span className="font-semibold">
                {currentQuote?.success &&
                currentQuote.subtotal !== undefined
                  ? formatPrice(currentQuote.subtotal)
                  : formatPrice(subtotal)}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span>Delivery</span>

              <span className="text-neutral-600">
                {quoteLoading
                  ? "Calculating..."
                  : currentQuote?.success &&
                      currentQuote.deliveryFee !== undefined
                    ? currentQuote.deliveryFee === 0
                      ? "Free"
                      : formatPrice(currentQuote.deliveryFee)
                    : !selectedCity
                      ? "Select city"
                      : currentQuote?.error
                        ? "Unavailable"
                        : "Calculating..."}
              </span>
            </div>

            {selectedCity && (
              <div className="flex items-center gap-2 text-xs text-neutral-500">
                <Truck size={15} />
                Delivering to {selectedCity}
              </div>
            )}

            <div className="flex justify-between gap-4 border-t border-burgundy/20 pt-5 text-lg font-extrabold">
              <span>Total</span>

              <span className="text-burgundy">
                {currentQuote?.success &&
                currentQuote.total !== undefined
                  ? formatPrice(currentQuote.total)
                  : "Pending"}
              </span>
            </div>
          </div>

          <p className="mt-5 text-xs leading-6 text-neutral-500">
            Delivery charges are automatically updated.
            Final pricing is verified by the server
            before your order is placed.
          </p>
        </aside>
      </div>
    </section>
  );
}

type FieldProps = {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  title?: string;
  placeholder?: string;
  autoComplete?: string;
  inputMode?: "numeric";
};

function Field({
  label,
  name,
  type = "text",
  required,
  minLength,
  maxLength,
  pattern,
  title,
  placeholder,
  autoComplete,
  inputMode,
}: FieldProps) {
  return (
    <div>
      <label
        htmlFor={`checkout-${name}`}
        className="mb-2 block text-sm font-semibold"
      >
        {label}
      </label>

      <input
        id={`checkout-${name}`}
        name={name}
        type={type}
        required={required}
        minLength={minLength}
        maxLength={maxLength}
        pattern={pattern}
        title={title}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        className="min-h-13 w-full border border-burgundy/20 bg-transparent px-4 py-3 outline-offset-2 focus:border-burgundy"
      />
    </div>
  );
}
