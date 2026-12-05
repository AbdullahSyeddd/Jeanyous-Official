
import { motion, useReducedMotion } from "motion/react";
import { ArrowDownRight } from "lucide-react";
import { Link } from "react-router";
import CustomizationStudio from "../components/CustomizationStudio";
import BespokeRequest from "../components/BespokeRequest";

export default function CustomizePage() {
  const reduceMotion = useReducedMotion();

  return (
    <main className="bg-ivory text-noir">
      <section
  className="relative isolate overflow-hidden bg-noir text-ivory"
  style={{
    backgroundImage: "linear-gradient(90deg, rgba(21,21,21,.82), rgba(21,21,21,.40)), url('/banners/IMG_7959.PNG')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  }}
>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-burgundy/25 blur-[110px]"
        />

        <div className="relative mx-auto max-w-[1440px] px-5 pb-16 pt-20 md:px-12 md:pb-24 md:pt-28 lg:px-20">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
          >
            <nav
              aria-label="Breadcrumb"
              className="mb-10 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory/55"
            >
              <Link to="/" className="hover:text-ivory">
                Home
              </Link>
              <span>/</span>
              <span className="text-ivory">Custom Studio</span>
            </nav>

            <div className="grid gap-10 lg:grid-cols-[1fr_340px] lg:items-end">
              <div>
                <p className="mb-6 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-taupe">
                  <span className="h-px w-8 bg-burgundy" />
                  The Personalization Atelier
                </p>

                <h1 className="font-editorial text-[clamp(4rem,10vw,9rem)] leading-[0.9] tracking-[-0.055em]">
                  Make It
                  <br />
                  <span className="italic text-taupe">
                    Yours.
                  </span>
                </h1>
              </div>

              <div className="lg:pb-3">
                <p className="max-w-sm text-sm leading-8 text-ivory/65 md:text-base">
                  One essential. Your signature.
                  Choose a color, select a graphic
                  and create a T-shirt that feels like you.
                </p>

                <a
                  href="#customize"
                  className="mt-8 inline-flex min-h-12 items-center gap-4 border-b border-ivory/35 pb-2 text-xs font-semibold uppercase tracking-[0.18em] transition hover:border-ivory"
                >
                  Enter the studio
                  <ArrowDownRight size={19} />
                </a>
              </div>
            </div>
          </motion.div>

          <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-ivory/15 pt-5 text-[10px] uppercase tracking-[0.2em] text-ivory/45">
            <span>Jeanyous Official</span>
            <span>Designed by You</span>
          </div>
        </div>
      </section>

      <BespokeRequest />

      <div className="border-t border-noir/10">
        <CustomizationStudio />
      </div>
    </main>
  );
}