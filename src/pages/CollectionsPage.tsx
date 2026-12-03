
import { motion, useReducedMotion } from "motion/react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import ProductCatalog from "../components/ProductCatalog";

export default function CollectionsPage() {
  const reduceMotion = useReducedMotion();

  return (
    <main className="bg-ivory text-noir">
      <section className="relative isolate overflow-hidden bg-noir text-ivory" style={{ backgroundImage: "linear-gradient(90deg, rgba(21,21,21,.90), rgba(21,21,21,.62)), url(https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1800&q=80)", backgroundSize: "cover", backgroundPosition: "center" }}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 top-0 h-96 w-96 rounded-full bg-burgundy/20 blur-[110px]"
        />

        <div className="relative mx-auto max-w-[1440px] px-5 pb-16 pt-20 md:px-12 md:pb-24 md:pt-28 lg:px-20">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
          >
            <div className="mb-10 flex flex-wrap items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory/55">
              <Link
                to="/"
                className="transition hover:text-ivory"
              >
                Home
              </Link>
              <span>/</span>
              <span className="text-ivory">
                Collections
              </span>
            </div>

            <div className="grid gap-10 lg:grid-cols-[1fr_340px] lg:items-end">
              <div>
                <p className="mb-6 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-taupe">
                  <span className="h-px w-8 bg-burgundy" />
                  The Jeanyous Wardrobe
                </p>

                <h1 className="font-editorial text-[clamp(4rem,10vw,9rem)] leading-[0.9] tracking-[-0.055em]">
                  The
                  <br />
                  <span className="italic text-taupe">
                    Collection.
                  </span>
                </h1>
              </div>

              <div className="lg:pb-3">
                <p className="max-w-sm text-sm leading-8 text-ivory/65 md:text-base">
                  Everyday essentials, thoughtfully
                  curated. Explore shirts, sweatshirts
                  and trousers for your personal style.
                </p>

                <a
                  href="#shop-products"
                  className="mt-8 inline-flex min-h-12 items-center gap-4 border-b border-ivory/35 pb-2 text-xs font-semibold uppercase tracking-[0.18em] transition hover:border-ivory"
                >
                  Explore the edit
                  <ArrowDownRight size={19} />
                </a>
              </div>
            </div>
          </motion.div>

          <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-ivory/15 pt-5 text-[10px] uppercase tracking-[0.2em] text-ivory/45">
            <span>Jeanyous Official</span>
            <span>Everyday / Elevated</span>
          </div>
        </div>
      </section>

      <div className="border-b border-noir/10 bg-[#EAE2D8]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-5 md:px-12 lg:px-20">
          <p className="text-xs font-medium tracking-wide text-noir/70">
            Your wardrobe, your way.
          </p>

          <Link
            to="/customize"
            className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-burgundy transition hover:opacity-70"
          >
            Customize your T-shirt
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>

      <div className="pt-16 md:pt-24">
        <ProductCatalog />
      </div>
    </main>
  );
}
