
import { motion, useReducedMotion } from "motion/react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import ProductCard from "../components/ProductCard";
import { formatPrice } from "../data/products";
import { useProducts, CatalogStatus } from "../context/ProductContext";

export default function NewArrivalsPage() {
  const reduceMotion = useReducedMotion();
  const { products, ready, error } = useProducts();

  const arrivals = (ready && !error ? products : []).filter(
    (product) => product.isNew,
  );

  const featured = arrivals[0];
  const remaining = arrivals.slice(1);

  return (
    <main className="bg-ivory text-noir">
    <section
  className="relative isolate overflow-hidden bg-noir text-ivory"
  style={{
    backgroundImage: "linear-gradient(90deg, rgba(21,21,21,.65), rgba(21,21,21,.30)), url('/banners/IMG_7958.PNG')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  }}
>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-0 h-96 w-96 rounded-full bg-burgundy/25 blur-[110px]"
        />

        <div className="relative mx-auto max-w-[1440px] px-5 pb-16 pt-20 md:px-12 md:pb-24 md:pt-28 lg:px-20">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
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
                New Arrivals
              </span>
            </div>

            <div className="grid gap-10 lg:grid-cols-[1fr_340px] lg:items-end">
              <div>
                <p className="mb-6 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-taupe">
                  <span className="h-px w-8 bg-burgundy" />
                  Fresh from Jeanyous
                </p>

                <h1 className="font-editorial text-[clamp(4rem,10vw,9rem)] leading-[0.9] tracking-[-0.055em]">
                  Just
                  <br />
                  <span className="italic text-taupe">
                    Arrived.
                  </span>
                </h1>
              </div>

              <div className="lg:pb-3">
                <p className="max-w-sm text-sm leading-8 text-ivory/65 md:text-base">
                  New pieces, new possibilities.
                  Discover the latest additions
                  to the Jeanyous wardrobe.
                </p>

                <a
                  href="#new-arrivals-edit"
                  className="mt-8 inline-flex min-h-12 items-center gap-4 border-b border-ivory/35 pb-2 text-xs font-semibold uppercase tracking-[0.18em] transition hover:border-ivory"
                >
                  Discover what's new
                  <ArrowDownRight size={19} />
                </a>
              </div>
            </div>
          </motion.div>

          <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-ivory/15 pt-5 text-[10px] uppercase tracking-[0.2em] text-ivory/45">
            <span>Jeanyous Official</span>
            <span>The Latest Edit</span>
          </div>
        </div>
      </section>

      <section className="bg-noir px-5 py-20 text-ivory md:px-12">
        <div className="mx-auto max-w-[1280px]">
          <p className="text-xs uppercase tracking-[0.35em] text-taupe">Jeanyous / Premium edit</p>
          <h2 className="font-editorial mt-5 text-6xl md:text-8xl">Exclusive Void.</h2>
          <div className="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-4">
            {products.filter(p=>p.isExclusive).map(p=><div key={p.id} className="bg-ivory p-3"><ProductCard product={p}/></div>)}
          </div>
          {!products.some(p=>p.isExclusive) && <p className="mt-4 text-taupe">The exclusive edit is coming soon.</p>}
        </div>
      </section>
      {featured && (
        <section
          id="new-arrivals-edit"
          className="mx-auto grid max-w-[1440px] scroll-mt-28 gap-10 px-5 py-20 md:px-12 md:py-28 lg:grid-cols-2 lg:items-center lg:gap-20 lg:px-20"
        >
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65 }}
          >
            <Link
              to={`/products/${encodeURIComponent(featured.id)}`}
              className="group relative block aspect-[4/5] overflow-hidden bg-[#EAE2D8]"
              aria-label={`View ${featured.name}`}
            >
              <img
                src={featured.image}
                alt={featured.name}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transform-none"
              />

              <span className="absolute left-5 top-5 bg-ivory px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-noir">
                New Arrival
              </span>

              <span
                aria-hidden="true"
                className="absolute bottom-5 right-5 flex h-12 w-12 items-center justify-center bg-ivory text-noir transition group-hover:bg-burgundy group-hover:text-white"
              >
                <ArrowUpRight size={20} />
              </span>
            </Link>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, delay: 0.1 }}
          >
            <p className="mb-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-burgundy">
              <span className="h-px w-8 bg-burgundy" />
              In the Spotlight
            </p>

            <h2 className="font-editorial text-[clamp(3rem,5vw,5.5rem)] leading-[1.02] tracking-[-0.045em]">
              {featured.name}
            </h2>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <span className="text-xl font-semibold text-burgundy">
                {formatPrice(featured.price)}
              </span>

              {featured.originalPrice && (
                <span className="text-sm text-noir/45 line-through">
                  {formatPrice(featured.originalPrice)}
                </span>
              )}
            </div>

            <div className="my-8 h-px w-full bg-noir/10" />

            <p className="max-w-md text-sm leading-8 text-noir/60 md:text-base">
              {featured.description}
            </p>

            <Link
              to={`/products/${encodeURIComponent(featured.id)}`}
              className="mt-9 inline-flex min-h-13 items-center justify-center gap-4 bg-burgundy px-8 py-4 text-xs font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-noir"
            >
              Explore this piece
              <ArrowUpRight size={18} />
            </Link>
          </motion.div>
        </section>
      )}

      <section className="bg-[#EEE8DF]">
        <div className="mx-auto max-w-[1440px] px-5 py-20 md:px-12 md:py-28 lg:px-20">
          <div className="mb-12 flex flex-col justify-between gap-6 border-b border-noir/10 pb-8 md:flex-row md:items-end">
            <div>
              <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.25em] text-burgundy">
                The New Season
              </p>

              <h2 className="font-editorial text-[clamp(2.8rem,6vw,5.5rem)] leading-[1.05] tracking-[-0.045em]">
                The Latest <span className="italic">Edit.</span>
              </h2>

              <p className="mt-5 text-sm text-noir/55">
                {arrivals.length} new pieces in our
                current collection.
              </p>
            </div>

            <Link
              to="/collections"
              className="inline-flex min-h-11 items-center gap-3 self-start border-b border-burgundy pb-2 text-xs font-semibold uppercase tracking-[0.15em] text-burgundy transition hover:text-noir md:self-auto"
            >
              Shop all collections
              <ArrowUpRight size={17} />
            </Link>
          </div>

          {!ready || error ? (
            <CatalogStatus />
          ) : remaining.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-3 md:gap-y-14 lg:grid-cols-4">
              {remaining.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          ) : (
            <div className="border border-noir/10 px-6 py-16 text-center">
              <p className="font-editorial text-3xl">
                More pieces coming soon.
              </p>
              <p className="mt-3 text-sm text-noir/55">
                Explore the rest of the collection.
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
