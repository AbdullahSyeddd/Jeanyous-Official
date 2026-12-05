import { Link } from "react-router";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  PenLine,
  ImagePlus,
  MessageCircle,
  Camera,
  Plus,
} from "lucide-react";

import Hero from "../components/Hero";
import ProductCard from "../components/ProductCard";
import { useProducts, CatalogStatus } from "../context/ProductContext";

const categories = [
  {
    title: "T-Shirts",
    label: "01 / EVERYDAY",
    image: "/products/waffle-henley-tshirt-black/1.webp",
  },
  {
    title: "Sweatshirts",
    label: "02 / THE LAYER",
    image: "/products/twisted-terry-sweatshirt-light-blue/1.webp",
  },
  {
    title: "Trousers",
    label: "03 / THE FIT",
    image: "/products/straight-leg-baggy-trousers-black/1.webp",
  },
];

const customSteps = [
  {
    number: "01",
    icon: ImagePlus,
    title: "Find Your Inspiration",
    description:
      "A Pinterest reference, a favorite design or an original idea. Start with something that inspires you.",
  },
  {
    number: "02",
    icon: PenLine,
    title: "Make It Personal",
    description:
      "Choose your article type and share your preferred colors, design, print placement and requirements.",
  },
  {
    number: "03",
    icon: MessageCircle,
    title: "Let's Create",
    description:
      "Connect with our team through WhatsApp or Instagram to discuss possibilities, pricing and availability.",
  },
];

const faqs = [
  {
    question: "Do you deliver across Pakistan?",
    answer:
      "Yes. Delivery charges are calculated at checkout according to your delivery location.",
  },
  {
    question: "What payment methods are available?",
    answer:
      "We currently offer Cash on Delivery. You can pay when your order arrives.",
  },
  {
    question: "Do I need an account to place an order?",
    answer:
      "No. You can place an order using guest checkout without creating an account.",
  },
  {
    question: "Can I request a custom design?",
    answer:
      "Absolutely. Visit our Custom Studio, share your inspiration and discuss your requirements with our team.",
  },
  {
    question: "How can I contact customer support?",
    answer:
      "You can reach our team through our Contact page, WhatsApp or Instagram.",
  },
];

export default function HomePage() {
  const reducedMotion = useReducedMotion();
  const { products, ready, error } = useProducts();

  const availableProducts = products.filter(
    (product) => product.stock > 0,
  );

  const featured = availableProducts
    .filter((product) => product.isNew)
    .slice(0, 4);

  const latestProducts =
    featured.length > 0
      ? featured
      : availableProducts.slice(0, 4);

  const everyday = availableProducts
    .filter(
      (product) =>
        !latestProducts.some(
          (featuredProduct) => featuredProduct.id === product.id,
        ),
    )
    .slice(0, 4);

  const reveal = {
    initial: reducedMotion ? false : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.1 },
    transition: {
      duration: reducedMotion ? 0 : 0.55,
    },
  };

  const productGrid =
    "mx-auto grid max-w-[1040px] grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-6";

  return (
    <>
      {/* ========================================
          01. EXISTING HERO
      ======================================== */}

      <Hero />

      {/* ========================================
          02. BRAND STRIP
      ======================================== */}

      <div className="border-b border-black/10 bg-ivory">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-y-6 px-5 py-7 text-center md:grid-cols-4 md:px-12">
          {[
            ["01", "Everyday Essentials"],
            ["02", "Unisex Style"],
            ["03", "Make It Yours"],
            ["04", "Made for Expression"],
          ].map(([number, title]) => (
            <div
              key={number}
              className="border-r border-black/10 px-3 last:border-r-0"
            >
              <p className="text-[10px] font-bold tracking-widest text-burgundy">
                {number}
              </p>

              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.08em] md:text-sm">
                {title}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================
          03. SHOP BY CATEGORY
      ======================================== */}

      <section
        id="collection"
        className="mx-auto max-w-[1320px] scroll-mt-24 px-5 py-20 md:px-12 md:py-28 lg:px-20"
      >
        <motion.div
          {...reveal}
          className="mb-10 flex flex-wrap items-end justify-between gap-6"
        >
          <div>
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.25em] text-burgundy">
              Discover the collection
            </p>

            <h2 className="font-editorial text-5xl font-normal tracking-[-0.05em] md:text-7xl">
              The Essentials.
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-7 text-neutral-600">
              Everyday pieces. Distinct personalities.
              Discover the essentials that fit your style.
            </p>
          </div>

          <Link
            to="/collections"
            className="inline-flex items-center gap-2 border-b border-burgundy pb-2 text-xs font-bold uppercase tracking-widest text-burgundy"
          >
            Shop All
            <ArrowUpRight size={17} />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {categories.map((category, index) => (
            <motion.div
              key={category.title}
              {...reveal}
              transition={{
                duration: reducedMotion ? 0 : 0.55,
                delay: reducedMotion ? 0 : index * 0.08,
              }}
            >
              <Link
                to="/collections"
                className="group relative block aspect-[4/5] overflow-hidden bg-[#d7cdc1]"
              >
                <img
                  src={category.image}
                  alt={`${category.title} collection`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-5 text-white md:p-7">
                  <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/80">
                    {category.label}
                  </p>

                  <div className="flex items-end justify-between gap-4">
                    <h3 className="font-editorial text-3xl md:text-4xl">
                      {category.title}
                    </h3>

                    <ArrowUpRight
                      size={23}
                      className="shrink-0 transition-transform duration-300 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1"
                    />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ========================================
          04. LATEST ARRIVALS
      ======================================== */}

      <section className="mx-auto max-w-[1320px] px-5 pb-20 md:px-12 md:pb-28 lg:px-20">
        <motion.div
          {...reveal}
          className="mb-10 flex flex-wrap items-end justify-between gap-6"
        >
          <div>
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.25em] text-burgundy">
              Fresh Drops / New Energy
            </p>

            <h2 className="font-editorial text-5xl font-normal tracking-[-0.05em] md:text-7xl">
              The Latest Arrivals.
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-7 text-neutral-600">
              Discover fresh additions to the Jeanyous
              collection. Your next favorite piece awaits.
            </p>
          </div>

          <Link
            to="/new-arrivals"
            className="inline-flex items-center gap-2 border-b border-burgundy pb-2 text-xs font-bold uppercase tracking-widest text-burgundy"
          >
            View New Arrivals
            <ArrowUpRight size={17} />
          </Link>
        </motion.div>

        <div className={productGrid}>
          {!ready || error ? (
            <div className="col-span-full">
              <CatalogStatus />
            </div>
          ) : latestProducts.length === 0 ? (
            <p className="col-span-full py-12 text-center">
              New pieces coming soon.
            </p>
          ) : (
            latestProducts.map((product, index) => (
              <motion.div
                key={product.id}
                {...reveal}
                transition={{
                  duration: reducedMotion ? 0 : 0.45,
                  delay: reducedMotion ? 0 : index * 0.07,
                }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))
          )}
        </div>
      </section>

      {/* ========================================
          05. EXCLUSIVE VOID
      ======================================== */}

      <section className="overflow-hidden bg-noir text-ivory">
        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-16 md:px-12 md:py-24 lg:grid-cols-[0.85fr_1.15fr] lg:px-20">
          <motion.div {...reveal}>
            <p className="mb-5 text-[11px] font-bold uppercase tracking-[0.3em] text-[#c8b9ac]">
              01 / The Signature Collection
            </p>

            <h2 className="font-editorial text-6xl leading-[0.98] tracking-[-0.05em] md:text-8xl">
              Exclusive
              <br />

              <span className="italic text-[#e2c8c3]">
                Void.
              </span>
            </h2>

            <div className="mt-8 h-px w-16 bg-[#c8b9ac]" />

            <p className="mt-7 max-w-md text-sm leading-8 text-ivory/70">
              Distinct textures, relaxed silhouettes and
              effortless styling. A collection for those
              who express themselves differently.
            </p>

            <p className="mt-4 max-w-md text-sm leading-8 text-ivory/60">
              Discover the Twisted Terry edit and explore
              a different approach to everyday fashion.
            </p>

            <Link
              to="/collections"
              className="mt-9 inline-flex items-center gap-4 border border-ivory/40 px-7 py-4 text-xs font-bold uppercase tracking-widest transition-colors hover:bg-ivory hover:text-noir"
            >
              Explore the Collection
              <ArrowUpRight size={18} />
            </Link>
          </motion.div>

          <motion.div
            {...reveal}
            className="grid grid-cols-2 gap-3 md:gap-5"
          >
            {[
              {
                id: "twisted-terry-shirt-grey",
                name: "Twisted Terry Shirt",
                image:
                  "/products/twisted-terry-shirt-grey/1.webp",
              },
              {
                id: "twisted-terry-sweatshirt-light-blue",
                name: "Twisted Terry Sweatshirt",
                image:
                  "/products/twisted-terry-sweatshirt-light-blue/1.webp",
              },
            ].map((item) => (
              <Link
                key={item.id}
                to={`/products/${item.id}`}
                className="group block"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-white/10">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-105"
                  />

                  <span className="absolute left-3 top-3 bg-noir/80 px-3 py-2 text-[8px] font-semibold uppercase tracking-widest text-white md:text-[10px]">
                    Exclusive Void
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-ivory md:text-sm">
                    {item.name}
                  </p>

                  <ArrowUpRight
                    size={17}
                    className="shrink-0 text-[#c8b9ac]"
                  />
                </div>
              </Link>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ========================================
          06. SEASONAL CAMPAIGN
      ======================================== */}

      <section className="relative isolate overflow-hidden bg-noir text-ivory">
        <img
          src="/banners/IMG_7956.PNG"
          alt="Jeanyous seasonal fashion campaign"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/85 via-black/55 to-black/20" />

        <motion.div
          {...reveal}
          className="relative mx-auto max-w-[1440px] px-6 py-24 md:px-12 md:py-36 lg:px-20"
        >
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-ivory/75">
            The Latest Edit
          </p>

          <h2 className="font-editorial max-w-4xl text-6xl font-normal leading-[1.05] tracking-[-0.05em] md:text-8xl">
            New Season.
            <br />

            <span className="italic text-[#e2c8c3]">
              New Energy.
            </span>
          </h2>

          <p className="mt-7 max-w-md text-sm leading-7 text-ivory/80">
            New perspectives. Everyday essentials.
            Discover pieces that complement your
            individuality and personal style.
          </p>

          <Link
            to="/new-arrivals"
            className="mt-9 inline-flex items-center gap-4 bg-burgundy px-7 py-4 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-[#8b1830]"
          >
            Explore New Arrivals
            <ArrowRight size={18} />
          </Link>
        </motion.div>
      </section>

      {/* ========================================
          07. THE EVERYDAY EDIT
      ======================================== */}

      {ready && !error && everyday.length > 0 && (
        <section className="mx-auto max-w-[1320px] px-5 py-20 md:px-12 md:py-28 lg:px-20">
          <motion.div
            {...reveal}
            className="mb-10 flex flex-wrap items-end justify-between gap-6"
          >
            <div>
              <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.25em] text-burgundy">
                Your Everyday Wardrobe
              </p>

              <h2 className="font-editorial text-5xl tracking-[-0.05em] md:text-7xl">
                The Everyday Edit.
              </h2>

              <p className="mt-4 max-w-lg text-sm leading-7 text-neutral-600">
                Versatile pieces for everyday moments.
                Find something that feels like you.
              </p>
            </div>

            <Link
              to="/collections"
              className="inline-flex items-center gap-2 border-b border-burgundy pb-2 text-xs font-bold uppercase tracking-widest text-burgundy"
            >
              Discover More
              <ArrowUpRight size={17} />
            </Link>
          </motion.div>

          <div className={productGrid}>
            {everyday.map((product, index) => (
              <motion.div
                key={product.id}
                {...reveal}
                transition={{
                  duration: reducedMotion ? 0 : 0.45,
                  delay: reducedMotion ? 0 : index * 0.07,
                }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* ========================================
          08. BRAND STATEMENT
      ======================================== */}

      <section className="border-y border-black/10 bg-[#ebe3d8] px-5 py-16 text-center md:py-24">
        <motion.div
          {...reveal}
          className="mx-auto max-w-4xl"
        >
          <p className="mb-6 text-[11px] font-bold uppercase tracking-[0.35em] text-burgundy">
            The Jeanyous Philosophy
          </p>

          <h2 className="font-editorial text-4xl leading-[1.15] tracking-[-0.04em] md:text-6xl">
            Style is personal.
            <br />

            <span className="italic text-burgundy">
              Make it your own.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-neutral-600">
            Clothing is more than what you wear.
            It reflects your personality, your choices
            and the story you want to tell.
          </p>

          <div className="mx-auto mt-8 h-px w-16 bg-burgundy" />
        </motion.div>
      </section>

      {/* ========================================
          09. CUSTOM STUDIO
      ======================================== */}

      <section className="mx-auto max-w-[1440px] px-5 py-20 md:px-12 md:py-28 lg:px-20">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <motion.div
            {...reveal}
            className="group relative aspect-[5/4] overflow-hidden bg-noir"
          >
            <img
              src="/banners/IMG_7959.PNG"
              alt="Jeanyous Custom Studio fashion collection"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-center transition-transform duration-700 motion-safe:group-hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

            <div className="absolute left-6 top-6 text-[10px] font-bold uppercase tracking-[0.25em] text-white md:left-8 md:top-8">
              Jeanyous / Custom Studio
            </div>

            <span className="absolute bottom-7 right-8 font-editorial text-3xl italic text-white">
              Made for you.
            </span>
          </motion.div>

          <motion.div {...reveal}>
            <div className="mb-5 flex items-center gap-2 text-burgundy">
              <PenLine size={17} />

              <span className="text-xs font-bold uppercase tracking-[0.25em]">
                The Custom Studio
              </span>
            </div>

            <h2 className="font-editorial text-6xl font-normal leading-[1.06] tracking-[-0.06em] md:text-8xl">
              Make It
              <br />

              <span className="italic text-burgundy">
                Yours.
              </span>
            </h2>

            <p className="mt-7 max-w-md text-sm leading-8 text-neutral-600">
              Have a design in mind? A Pinterest reference,
              an original artwork or something you have
              always wanted to wear?
            </p>

            <p className="mt-4 max-w-md text-sm leading-8 text-neutral-600">
              Share your inspiration with our team and
              discuss how we can bring your idea to life.
            </p>

            <Link
              to="/customize"
              className="mt-9 inline-flex items-center gap-4 bg-burgundy px-7 py-4 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-[#8b1830]"
            >
              Start Customizing
              <ArrowUpRight size={18} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ========================================
          10. HOW CUSTOMIZATION WORKS
      ======================================== */}

      <section className="border-y border-black/10 bg-[#ebe3d8]">
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-12 md:py-24">
          <motion.div
            {...reveal}
            className="text-center"
          >
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-burgundy">
              From Inspiration to Expression
            </p>

            <h2 className="font-editorial text-5xl tracking-tight md:text-6xl">
              Your Idea. Your Style.
            </h2>

            <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-neutral-600">
              Three simple steps to start your
              customization journey with Jeanyous.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {customSteps.map((step, index) => {
              const Icon = step.icon;

              return (
                <motion.div
                  key={step.number}
                  {...reveal}
                  transition={{
                    duration: reducedMotion ? 0 : 0.5,
                    delay: reducedMotion ? 0 : index * 0.08,
                  }}
                  className="group border border-black/10 bg-ivory p-7 transition-colors hover:border-burgundy/50 md:p-8"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-editorial text-5xl text-burgundy">
                      {step.number}.
                    </span>

                    <div className="flex h-12 w-12 items-center justify-center border border-burgundy/20 text-burgundy transition-colors group-hover:bg-burgundy group-hover:text-white">
                      <Icon size={23} strokeWidth={1.5} />
                    </div>
                  </div>

                  <h3 className="mt-7 text-lg font-semibold">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-neutral-600">
                    {step.description}
                  </p>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/customize"
              className="inline-flex items-center gap-3 border border-burgundy px-7 py-4 text-xs font-bold uppercase tracking-widest text-burgundy transition-colors hover:bg-burgundy hover:text-white"
            >
              Bring Your Idea to Life
              <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================
          11. OUR STORY
      ======================================== */}

      <section className="border-b border-black/10 bg-ivory">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 py-20 md:grid-cols-2 md:px-12 md:py-28 lg:px-20">
          <motion.div
            {...reveal}
            className="group relative aspect-[16/10] overflow-hidden bg-noir"
          >
            <img
              src="/banners/our-story.webp"
              alt="Jeanyous Official fashion campaign"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-center transition-transform duration-700 motion-safe:group-hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

            <div className="absolute bottom-7 left-7 md:bottom-10 md:left-10">
              <div className="inline-flex flex-col items-end">
                <span className="font-editorial text-4xl font-bold leading-none tracking-tight text-white md:text-5xl">
                  Jeanyous
                </span>

                <span className="mt-1 text-[10px] tracking-[0.2em] text-white/90">
                  By Void
                </span>
              </div>

              <p className="mt-4 text-[10px] font-medium uppercase tracking-[0.3em] text-white/90">
                Wear Your Own Story
              </p>
            </div>
          </motion.div>

          <motion.div {...reveal}>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-burgundy">
              Our Story
            </p>

            <h2 className="font-editorial text-5xl tracking-[-0.05em] md:text-6xl">
              More Than
              <br />
              Just Clothing.
            </h2>

            <p className="mt-6 max-w-md text-sm leading-8 text-neutral-600">
              Jeanyous is about personal style,
              everyday comfort and the freedom to
              express yourself through what you wear.
            </p>

            <p className="mt-4 max-w-md text-sm leading-8 text-neutral-600">
              From everyday essentials to personal
              customization, our approach is simple:
              clothing should complement who you are.
            </p>

            <Link
              to="/about"
              className="mt-8 inline-flex items-center gap-3 border-b border-burgundy pb-2 text-xs font-bold uppercase tracking-widest text-burgundy"
            >
              Discover Our Story
              <ArrowUpRight size={17} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ========================================
          12. CUSTOMER FAQ
      ======================================== */}

      <section className="mx-auto grid max-w-[1320px] gap-12 px-5 py-20 md:grid-cols-[0.8fr_1.2fr] md:px-12 md:py-28 lg:px-20">
        <motion.div {...reveal}>
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-burgundy">
            Customer Care
          </p>

          <h2 className="font-editorial text-5xl tracking-tight md:text-7xl">
            Good to
            <br />

            <span className="italic text-burgundy">
              Know.
            </span>
          </h2>

          <p className="mt-5 max-w-sm text-sm leading-7 text-neutral-600">
            A few things you might want to know
            before placing your next order.
          </p>

          <Link
            to="/contact"
            className="mt-7 inline-flex items-center gap-3 border-b border-burgundy pb-2 text-xs font-bold uppercase tracking-widest text-burgundy"
          >
            Contact Our Team
            <ArrowUpRight size={16} />
          </Link>
        </motion.div>

        <motion.div
          {...reveal}
          className="border-t border-black/10"
        >
          {faqs.map((faq, index) => (
            <details
              key={faq.question}
              className="group border-b border-black/10 py-6"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 [&::-webkit-details-marker]:hidden">
                <div className="flex items-center gap-4">
                  <span className="text-[10px] font-bold tracking-widest text-burgundy">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="text-sm font-semibold md:text-base">
                    {faq.question}
                  </span>
                </div>

                <Plus
                  size={20}
                  strokeWidth={1.5}
                  className="shrink-0 text-burgundy transition-transform duration-300 group-open:rotate-45"
                />
              </summary>

              <p className="mt-4 pl-8 pr-5 text-sm leading-7 text-neutral-600">
                {faq.answer}
              </p>
            </details>
          ))}
        </motion.div>
      </section>

      {/* ========================================
          13. INSTAGRAM / SOCIAL
      ======================================== */}

      <section className="relative isolate overflow-hidden bg-burgundy px-5 py-20 text-center text-ivory md:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center overflow-hidden"
        >
          <span className="select-none whitespace-nowrap font-editorial text-[clamp(7rem,22vw,25rem)] font-bold leading-none text-white/[0.035]">
            Jeanyous
          </span>
        </div>

        <motion.div {...reveal}>
          <div className="mx-auto mb-7 flex h-14 w-14 items-center justify-center rounded-full border border-ivory/30">
            <Camera size={25} strokeWidth={1.4} />
          </div>

          <p className="mb-5 text-xs font-bold uppercase tracking-[0.3em] text-ivory/70">
            Beyond the Collection
          </p>

          <h2 className="font-editorial text-5xl tracking-tight md:text-7xl">
            Follow the Journey.
          </h2>

          <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-ivory/80">
            Discover new collections, styling inspiration
            and moments behind the brand.
            Stay connected with Jeanyous.
          </p>

          <a
            href="https://www.instagram.com/jeanyousofficials/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-4 border border-ivory/50 px-8 py-4 text-xs font-bold uppercase tracking-widest transition-colors hover:bg-ivory hover:text-burgundy"
          >
            @jeanyousofficials
            <ArrowUpRight size={18} />
          </a>
        </motion.div>
      </section>
    </>
  );
}