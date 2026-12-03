
import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  ChevronDown,
  Package,
  RefreshCw,
} from "lucide-react";

import {
  getCustomerOrders,
  type CustomerOrder,
} from "../../lib/ordersApi";

import { formatPrice } from "../../data/products";

const statusStyles: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-blue-100 text-blue-800",
  shipped: "bg-violet-100 text-violet-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-800",
};

function formatDate(value: string) {
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)
    ? value.replace(" ", "T") + "Z"
    : value;

  const date = new Date(normalized);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-PK", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Karachi",
  });
}

export default function CustomerOrders() {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");

    getCustomerOrders()
      .then((data) => {
        if (active) setOrders(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load orders."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">My Orders</h2>
          <p className="mt-2 text-sm text-neutral-600">
            View and track your recent purchases.
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => setRefreshKey((value) => value + 1)}
          className="inline-flex items-center gap-2 border border-burgundy/20 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-burgundy transition hover:bg-burgundy/5 disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {loading ? (
        <div
          role="status"
          className="mt-8 border border-burgundy/15 px-6 py-14 text-center text-sm text-neutral-600"
        >
          Loading your orders...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="mt-8 border border-red-200 p-6 text-sm text-red-700"
        >
          {error}

          <button
            type="button"
            onClick={() => setRefreshKey((value) => value + 1)}
            className="ml-3 font-bold underline"
          >
            Try again
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-8 flex flex-col items-center border border-burgundy/15 px-6 py-14 text-center">
          <Package
            size={44}
            strokeWidth={1.3}
            className="text-burgundy/60"
          />

          <h3 className="mt-5 text-lg font-bold">
            No orders yet
          </h3>

          <p className="mt-3 max-w-sm text-sm leading-7 text-neutral-600">
            Your purchases will appear here once you
            place your first order while signed in.
          </p>

          <Link
            to="/collections"
            className="mt-7 inline-flex items-center gap-2 bg-burgundy px-6 py-3 text-xs font-bold uppercase tracking-widest text-white"
          >
            Explore Collections
            <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          <p className="text-xs uppercase tracking-widest text-neutral-500">
            {orders.length} recent {orders.length === 1 ? "order" : "orders"}
          </p>

          {orders.map((order) => {
            const isExpanded = expanded === order.id;

            return (
              <article
                key={order.id}
                className="border border-burgundy/15 bg-[#F5EBDD]"
              >
                <div className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-burgundy/10 text-burgundy">
                        <Package size={21} />
                      </div>

                      <div className="min-w-0">
                        <p className="break-all text-sm font-bold">
                          {order.orderNumber}
                        </p>

                        <p className="mt-1 text-xs text-neutral-500">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider ${
                        statusStyles[order.status] ||
                        "bg-neutral-200 text-neutral-700"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-4 border-t border-burgundy/10 pt-5 sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-neutral-500">
                        Items
                      </p>

                      <p className="mt-1 text-sm font-bold">
                        {order.items.reduce(
                          (total, item) => total + item.quantity,
                          0
                        )}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-neutral-500">
                        Payment
                      </p>

                      <p className="mt-1 text-sm font-bold">
                        Cash on Delivery
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-neutral-500">
                        Order Total
                      </p>

                      <p className="mt-1 text-sm font-extrabold text-burgundy">
                        {formatPrice(order.total)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() =>
                      setExpanded(isExpanded ? null : order.id)
                    }
                    className="mt-6 flex w-full items-center justify-between border border-burgundy/20 px-4 py-3 text-xs font-bold uppercase tracking-wider text-burgundy transition hover:bg-burgundy/5"
                  >
                    {isExpanded ? "Hide Details" : "View Order Details"}

                    <ChevronDown
                      size={17}
                      className={`transition-transform ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                </div>

                {isExpanded && (
                  <div className="border-t border-burgundy/15 bg-ivory p-5 sm:p-6">
                    <h3 className="text-sm font-bold uppercase tracking-wider">
                      Purchased Items
                    </h3>

                    <div className="mt-5 space-y-4">
                      {order.items.map((item, index) => (
                        <div
                          key={`${order.id}-${index}`}
                          className="flex justify-between gap-4 border-b border-burgundy/10 pb-4"
                        >
                          <div>
                            <p className="text-sm font-bold">
                              {item.name}
                            </p>

                            <p className="mt-1 text-xs text-neutral-600">
                              {[item.size, item.color]
                                .filter(Boolean)
                                .join(" / ")}
                            </p>

                            <p className="mt-2 text-xs text-neutral-600">
                              Qty: {item.quantity} ×{" "}
                              {formatPrice(item.unitPrice)}
                            </p>
                          </div>

                          <p className="shrink-0 text-sm font-bold">
                            {formatPrice(item.lineTotal)}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-6 space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>{formatPrice(order.subtotal)}</span>
                      </div>

                      <div className="flex justify-between">
                        <span>Delivery Charges</span>
                        <span>{formatPrice(order.deliveryFee)}</span>
                      </div>

                      <div className="flex justify-between border-t border-burgundy/20 pt-4 font-extrabold">
                        <span>Total</span>
                        <span className="text-burgundy">
                          {formatPrice(order.total)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
