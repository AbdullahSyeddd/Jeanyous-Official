
import { useEffect } from "react";
import {
  Link,
  Outlet,
  ScrollRestoration,
  useLocation,
} from "react-router";
import {
  ArrowUpRight,
  Shirt,
  Truck,
  ShieldCheck,
} from "lucide-react";

import Navbar from "../components/Navbar";
import CartDrawer from "../context/CartDrawer";

const shopLinks = [
  { label: "Collections", to: "/collections" },
  { label: "New Arrivals", to: "/new-arrivals" },
  { label: "Customize", to: "/customize" },
];

const companyLinks = [
  { label: "Our Story", to: "/about" },
  { label: "Contact", to: "/contact" },
];

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const frame = requestAnimationFrame(() => {
        document.getElementById(hash.slice(1))?.scrollIntoView();
      });

      return () => cancelAnimationFrame(frame);
    }

    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);

  return null;
}

export default function StoreLayout() {
  return (
    <div className="min-h-screen bg-ivory">
      <ScrollToTop />
      <Navbar />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[500] focus:bg-ivory focus:px-5 focus:py-3 focus:text-burgundy"
      >
        Skip to main content
      </a>

      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>

      <section
        aria-label="Store highlights"
        className="border-y border-black/10 bg-[#ebe3d8] px-5 py-10 md:px-12"
      >
        <div className="mx-auto grid max-w-[1280px] gap-8 sm:grid-cols-3">
          <div className="flex items-center gap-4">
            <Shirt
              size={28}
              strokeWidth={1.3}
              className="shrink-0 text-burgundy"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.12em]">
                Everyday Essentials
              </p>
              <p className="mt-1 text-xs leading-5 text-neutral-600">
                Unisex clothing and personal style
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Truck
              size={28}
              strokeWidth={1.3}
              className="shrink-0 text-burgundy"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.12em]">
                Pakistan Delivery
              </p>
              <p className="mt-1 text-xs leading-5 text-neutral-600">
                Delivery across Pakistan
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <ShieldCheck
              size={28}
              strokeWidth={1.3}
              className="shrink-0 text-burgundy"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.12em]">
                Cash on Delivery
              </p>
              <p className="mt-1 text-xs leading-5 text-neutral-600">
                Pay when your order arrives
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-noir px-5 pt-20 text-ivory md:px-12 md:pt-24">
        <div className="mx-auto grid max-w-[1440px] gap-14 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">
          <div>
            <Link
              to="/"
              aria-label="Jeanyous Official homepage"
              className="inline-block"
            >
              <div className="inline-flex flex-col items-end select-none">
  <span className="font-editorial text-5xl font-bold leading-none tracking-tight text-ivory md:text-6xl">
    Jeanyous
  </span>

  <span className="mt-2 text-xs font-medium leading-none tracking-[0.25em] text-ivory/80">
    By Void
  </span>
</div>
            </Link>

            <p className="mt-6 max-w-xs text-sm leading-7 text-ivory/65">
              Contemporary essentials for those who choose
              to express their own story.
            </p>

            <p className="font-editorial mt-8 text-xl italic text-[#c8b9ac]">
              Wear Your Own Story.
            </p>
          </div>

          <nav aria-label="Footer shop links">
            <h2 className="text-xs font-bold uppercase tracking-[0.25em] text-[#e9a8b7]">
              Explore
            </h2>

            <div className="mt-7 flex flex-col gap-4">
              {shopLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="w-fit text-sm text-ivory/65 transition hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </nav>

          <nav aria-label="Footer company links">
            <h2 className="text-xs font-bold uppercase tracking-[0.25em] text-[#e9a8b7]">
              Jeanyous
            </h2>

            <div className="mt-7 flex flex-col gap-4">
              {companyLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="w-fit text-sm text-ivory/65 transition hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <Link
              to="/contact"
              className="mt-8 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-ivory transition hover:text-[#e9a8b7]"
            >
              Get in Touch
              <ArrowUpRight size={17} />
            </Link>
          </nav>
        </div>

        <div className="mx-auto mt-20 max-w-[1440px] border-t border-white/15 py-7">
          <div className="flex flex-col justify-between gap-6 text-xs text-ivory/50 sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} Jeanyous Official.
              All rights reserved.
            </p>

            <div className="flex flex-wrap items-center gap-4">

              {/* WhatsApp */}
              <a
                href="https://wa.me/923215899633"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Contact Jeanyous on WhatsApp"
                title="WhatsApp"
                className="group flex h-11 w-11 items-center justify-center rounded-full border border-ivory/25 text-ivory transition-all duration-300 hover:-translate-y-1 hover:border-[#25D366] hover:bg-[#25D366] hover:text-white"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="21"
                  height="21"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.1-.198.05-.372-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.693.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12.004 0C5.373 0 0 5.373 0 12c0 2.123.556 4.116 1.527 5.847L0 24l6.305-1.654A11.94 11.94 0 0 0 12.004 24C18.627 24 24 18.627 24 12S18.627 0 12.004 0zm0 21.818a9.82 9.82 0 0 1-5.006-1.37l-.359-.213-3.741.981.999-3.646-.234-.374A9.8 9.8 0 0 1 2.182 12c0-5.423 4.399-9.818 9.822-9.818 5.419 0 9.814 4.395 9.814 9.818s-4.395 9.818-9.814 9.818z" />
                </svg>
              </a>

              {/* Instagram */}
              <a
                href="https://www.instagram.com/jeanyousofficials/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Jeanyous Official on Instagram"
                title="@jeanyousofficials"
                className="group flex h-11 w-11 items-center justify-center rounded-full border border-ivory/25 text-ivory transition-all duration-300 hover:-translate-y-1 hover:border-[#E1306C] hover:bg-[#E1306C] hover:text-white"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="21"
                  height="21"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  aria-hidden="true"
                >
                  <rect
                    x="3"
                    y="3"
                    width="18"
                    height="18"
                    rx="5"
                  />
                  <circle cx="12" cy="12" r="4" />
                  <circle
                    cx="17.5"
                    cy="6.5"
                    r="1"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>
              </a>

              {/* Contact Number */}
              <a
                href="tel:+923215899633"
                className="text-xs font-medium tracking-wider text-ivory/65 transition-colors duration-300 hover:text-white"
              >
                0321 5899633
              </a>

            </div>
          </div>
        </div>
      </footer>

      <CartDrawer />
      <ScrollRestoration />
    </div>
  );
}
