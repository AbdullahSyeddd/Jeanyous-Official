
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";

import {
  ArrowRight,
  LogOut,
  Package,
  UserRound,
} from "lucide-react";

import {
  getCurrentUser,
  logout,
  type Customer,
} from "../lib/authApi";

import CustomerOrders from "../components/account/CustomerOrders";

type Tab = "profile" | "orders";

const tabs: {
  id: Tab;
  label: string;
  icon: typeof UserRound;
}[] = [
  { id: "profile", label: "My Profile", icon: UserRound },
  { id: "orders", label: "My Orders", icon: Package },
];

export default function AccountPage() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<Tab>("profile");
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then((user) => {
        if (active) setCustomer(user);
      })
      .catch(() => {
        if (active) setCustomer(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setMessage("");

    try {
      await logout();
      setCustomer(null);
      navigate("/login", { replace: true });
    } catch {
      setMessage("Could not sign out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  if (loading) {
    return (
      <section className="mx-auto flex min-h-[65vh] max-w-[1200px] items-center justify-center px-5">
        <p role="status" className="text-sm text-neutral-600">
          Loading your account...
        </p>
      </section>
    );
  }

  if (!customer) {
    return (
      <section className="mx-auto flex min-h-[65vh] max-w-[760px] flex-col items-center justify-center px-5 py-20 text-center">
        <UserRound
          size={48}
          strokeWidth={1.3}
          className="text-burgundy"
        />

        <h1 className="mt-7 text-4xl font-extrabold tracking-[-0.06em]">
          MY ACCOUNT.
        </h1>

        <p className="mt-4 text-sm leading-7 text-neutral-600">
          Sign in to view your Jeanyous account.
          You can still shop and check out as a guest.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 bg-burgundy px-6 py-3 text-xs font-bold uppercase tracking-widest text-white"
          >
            Sign In <ArrowRight size={16} />
          </Link>

          <Link
            to="/signup"
            className="inline-flex items-center gap-2 border border-burgundy px-6 py-3 text-xs font-bold uppercase tracking-widest text-burgundy"
          >
            Create Account
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto min-h-[65vh] max-w-[1200px] px-5 py-14 md:px-10 md:py-20">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-burgundy">
        Jeanyous Official
      </p>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-5">
        <h1 className="text-4xl font-extrabold tracking-[-0.06em] sm:text-5xl">
          MY ACCOUNT.
        </h1>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="inline-flex items-center gap-2 border border-burgundy px-5 py-3 text-xs font-bold uppercase tracking-widest text-burgundy transition hover:bg-burgundy/5 disabled:opacity-60"
        >
          <LogOut size={16} />
          {loggingOut ? "Signing Out..." : "Sign Out"}
        </button>
      </div>

      <p className="mt-4 text-sm text-neutral-600">
        Welcome back, {customer.name}.
      </p>

      {message && (
        <p role="alert" className="mt-4 text-sm text-burgundy">
          {message}
        </p>
      )}

      <div className="mt-10 grid gap-10 md:grid-cols-[250px_1fr]">
        <nav
          aria-label="Account sections"
          className="flex gap-2 overflow-x-auto border-b border-burgundy/15 pb-4 md:flex-col md:border-b-0 md:border-r md:pb-0 md:pr-6"
        >
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              aria-current={activeTab === id ? "page" : undefined}
              className={`flex shrink-0 items-center gap-3 px-4 py-3 text-left text-sm font-semibold transition ${
                activeTab === id
                  ? "bg-burgundy text-white"
                  : "text-neutral-600 hover:bg-burgundy/5 hover:text-burgundy"
              }`}
            >
              <Icon size={19} strokeWidth={1.7} />
              {label}
            </button>
          ))}
        </nav>

        <div className="min-h-80 min-w-0">
          {activeTab === "profile" && (
            <div>
              <h2 className="text-2xl font-bold">
                My Profile
              </h2>

              <div className="mt-8 border border-burgundy/15 bg-[#F5EBDD] p-7">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-burgundy/10 text-burgundy">
                    <UserRound size={26} />
                  </div>

                  <div className="min-w-0">
                    <p className="font-bold">
                      {customer.name}
                    </p>

                    <p className="mt-1 break-all text-xs text-neutral-600">
                      {customer.email}
                    </p>
                  </div>
                </div>

                <div className="mt-7 border-t border-burgundy/15 pt-5">
                  <p className="text-xs font-bold uppercase tracking-widest text-neutral-500">
                    Account Type
                  </p>

                  <p className="mt-2 text-sm font-semibold capitalize">
                    {customer.role}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "orders" && (
            <CustomerOrders key={customer.id} />
          )}


        </div>
      </div>
    </section>
  );
}
