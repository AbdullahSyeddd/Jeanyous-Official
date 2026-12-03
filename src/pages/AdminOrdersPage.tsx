
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowPathIcon } from "../components/admin/AdminIcons";

import {
  getAdminOrders,
  updateAdminOrderStatus,
  NEXT_STATUSES,
  type AdminOrder,
  type OrderStatus,
} from "../lib/adminOrdersApi";

function money(value: number) {
  return `Rs. ${Number(value).toLocaleString("en-PK")}`;
}

function formatDate(value: string) {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("en-PK");
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      setOrders(await getAdminOrders());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load orders"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders.filter((order) => {
      if (filter !== "all" && order.status !== filter) return false;

      if (!query) return true;

      return [
        order.order_number,
        order.customer_name,
        order.email,
        order.phone,
        order.city,
      ].some((value) => value.toLowerCase().includes(query));
    });
  }, [orders, filter, search]);

  async function changeStatus(
    order: AdminOrder,
    status: OrderStatus
  ) {
    if (busyId || !NEXT_STATUSES[order.status]?.includes(status)) {
      return;
    }

    if (
      status === "cancelled" &&
      !window.confirm(
        `Cancel order ${order.order_number}? Purchased quantities will be returned to inventory. This action cannot be undone.`
      )
    ) {
      return;
    }

    setBusyId(order.id);
    setError("");
    setNotice("");

    try {
      await updateAdminOrderStatus(order.id, status);
      setNotice(`${order.order_number} updated to ${status}.`);
      await loadOrders();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Status update failed"
      );
    } finally {
      setBusyId(null);
    }
  }

  const totalOrders = orders.length;
  const pendingOrders = orders.filter(
    (order) => order.status === "pending"
  ).length;
  const completedOrders = orders.filter(
    (order) => order.status === "delivered"
  ).length;

  return (
    <section className="mx-auto max-w-[1440px] px-5 py-10 md:px-10">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#690D20]">
            Jeanyous Management
          </p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight">
            ORDERS.
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            Manage customer orders and delivery progress.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadOrders()}
          disabled={loading}
          className="inline-flex items-center gap-2 border border-[#690D20]/20 px-5 py-3 text-sm font-semibold disabled:opacity-50"
        >
          <ArrowPathIcon />
          Refresh
        </button>
      </div>

      <div className="mt-9 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total Orders", value: totalOrders },
          { label: "Pending", value: pendingOrders },
          { label: "Delivered", value: completedOrders },
        ].map((item) => (
          <div
            key={item.label}
            className="border border-[#690D20]/15 bg-[#F5EBDD] p-6"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
              {item.label}
            </p>
            <p className="mt-3 text-3xl font-extrabold">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-4">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search orders or customers..."
          aria-label="Search orders"
          className="min-h-12 min-w-[240px] flex-1 border border-[#690D20]/20 bg-transparent px-4 outline-offset-2"
        />

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          aria-label="Filter orders"
          className="min-h-12 border border-[#690D20]/20 bg-[#F5F0E8] px-4"
        >
          <option value="all">All Orders</option>
          {Object.keys(NEXT_STATUSES).map((status) => (
            <option key={status} value={status}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p role="alert" className="mt-5 text-sm text-red-700">
          {error}
        </p>
      )}

      {notice && (
        <p role="status" className="mt-5 text-sm text-green-800">
          {notice}
        </p>
      )}

      <div className="mt-6 overflow-x-auto border border-[#690D20]/15">
        <table className="w-full min-w-[1000px] text-left text-sm">
          <thead className="bg-[#F5EBDD] text-xs uppercase tracking-wider">
            <tr>
              {[
                "Order",
                "Customer",
                "Contact",
                "City",
                "Total",
                "Status",
                "Action",
              ].map((heading) => (
                <th key={heading} className="px-5 py-4">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="p-8 text-center">
                  Loading orders...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-neutral-500">
                  No orders found.
                </td>
              </tr>
            ) : (
              filtered.map((order) => (
                <tr
                  key={order.id}
                  className="border-t border-[#690D20]/10 align-top"
                >
                  <td className="px-5 py-5">
                    <p className="font-bold text-[#690D20]">
                      {order.order_number}
                    </p>
                    <p className="mt-1 text-xs text-neutral-500">
                      {formatDate(order.created_at)}
                    </p>
                  </td>

                  <td className="px-5 py-5 font-semibold">
                    {order.customer_name}
                  </td>

                  <td className="px-5 py-5">
                    <p>{order.phone}</p>
                    <p className="mt-1 text-xs text-neutral-500">
                      {order.email}
                    </p>
                  </td>

                  <td className="px-5 py-5">{order.city}</td>

                  <td className="px-5 py-5 font-bold">
                    {money(order.total)}
                  </td>

                  <td className="px-5 py-5">
                    <span className="inline-block bg-[#690D20]/10 px-3 py-2 text-xs font-bold uppercase text-[#690D20]">
                      {order.status}
                    </span>
                  </td>

                  <td className="px-5 py-5">
                    <div className="flex flex-wrap gap-2">
                      {(NEXT_STATUSES[order.status] ?? []).map(
                        (status) => (
                          <button
                            key={status}
                            type="button"
                            disabled={busyId === order.id}
                            onClick={() =>
                              void changeStatus(order, status)
                            }
                            className="border border-[#690D20] px-3 py-2 text-xs font-semibold capitalize text-[#690D20] hover:bg-[#690D20] hover:text-white disabled:opacity-40"
                          >
                            {busyId === order.id
                              ? "Saving..."
                              : status}
                          </button>
                        )
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
