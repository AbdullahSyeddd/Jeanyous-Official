
import { Link } from "react-router";
import {
  ClipboardList,
  Package,
  Settings2,
  ArrowUpRight,
} from "lucide-react";

const sections = [
  {
    title: "Orders",
    description: "View orders and update their delivery status.",
    path: "/admin/orders",
    icon: ClipboardList,
  },
  {
    title: "Delivery Settings",
    description: "Configure shipping charges and checkout availability.",
    path: "/admin/delivery",
    icon: Settings2,
  },
  {
    title: "Inventory",
    description: "Manage products, stock, pricing and new arrivals.",
    path: "/admin/inventory",
    icon: Package,
  },
];

export default function AdminDashboardPage() {
  return (
    <section className="mx-auto max-w-[1200px] px-5 py-12 md:px-10 md:py-20">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#690D20]">
        Jeanyous Official
      </p>

      <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
        ADMIN DASHBOARD.
      </h1>

      <p className="mt-4 text-sm text-neutral-600">
        Manage your store from one place.
      </p>

      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {sections.map((section) => {
          const Icon = section.icon;

          return (
            <Link
              key={section.title}
              to={section.path}
              className="group border border-[#690D20]/15 bg-[#F5EBDD] p-7 transition hover:border-[#690D20]"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center bg-[#690D20]/10 text-[#690D20]">
                  <Icon size={24} />
                </div>

                <ArrowUpRight
                  size={20}
                  className="text-[#690D20] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </div>

              <h2 className="mt-7 text-xl font-bold">
                {section.title}
              </h2>

              <p className="mt-3 text-sm leading-6 text-neutral-600">
                {section.description}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
