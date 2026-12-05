
import { useId, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Check,
  RotateCcw,
  ShoppingBag,
} from "lucide-react";
import {
  CUSTOM_TEE_BASE_PRICE,
  customPrints,
  useCart,
} from "../context/CartContext";

type ShirtColor = {
  id: string;
  label: string;
  fill: string;
  ink: string;
};

type PrintDesign = {
  id: string;
  name: string;
  price: number;
};

const colors: ShirtColor[] = [
  {
    id: "ivory",
    label: "Ivory",
    fill: "#F3E9D8",
    ink: "#790B13",
  },
  {
    id: "black",
    label: "Black",
    fill: "#242424",
    ink: "#FFF0DC",
  },
  {
    id: "burgundy",
    label: "Burgundy",
    fill: "#790B13",
    ink: "#FFF0DC",
  },
  {
    id: "grey",
    label: "Grey",
    fill: "#A6A5A2",
    ink: "#252525",
  },
];

const designs: PrintDesign[] = customPrints.map(
  (print) => ({ ...print }),
);

const sizes = ["S", "M", "L", "XL"];
const BASE_PRICE = CUSTOM_TEE_BASE_PRICE;

function formatPrice(value: number) {
  return `Rs. ${value.toLocaleString("en-PK")}`;
}

function PrintArtwork({
  design,
  ink,
}: {
  design: string;
  ink: string;
}) {
  if (design === "none") return null;

  if (design === "original") {
    return (
      <g fill={ink} textAnchor="middle">
        <text
          x="200"
          y="222"
          fontSize="24"
          fontWeight="900"
          letterSpacing="-1"
        >
          JEANYOUS
        </text>
        <text
          x="200"
          y="237"
          fontSize="7"
          letterSpacing="3"
        >
          BE ORIGINAL
        </text>
        <path
          d="M147 245 H253"
          stroke={ink}
          strokeWidth="1"
        />
      </g>
    );
  }

  if (design === "freedom") {
    return (
      <g fill={ink} textAnchor="middle">
        <text
          x="200"
          y="211"
          fontSize="12"
          fontWeight="700"
          letterSpacing="3"
        >
          LIVE FREE
        </text>
        <text
          x="200"
          y="237"
          fontSize="30"
          fontWeight="900"
          letterSpacing="-2"
        >
          CREATE.
        </text>
        <text
          x="200"
          y="252"
          fontSize="7"
          letterSpacing="2"
        >
          YOUR OWN PATH
        </text>
      </g>
    );
  }

  if (design === "street") {
    return (
      <g fill="none" stroke={ink} strokeWidth="2">
        <circle cx="200" cy="223" r="37" />
        <circle cx="200" cy="223" r="32" />
        <text
          x="200"
          y="218"
          textAnchor="middle"
          fill={ink}
          stroke="none"
          fontSize="11"
          fontWeight="900"
        >
          STREET
        </text>
        <text
          x="200"
          y="232"
          textAnchor="middle"
          fill={ink}
          stroke="none"
          fontSize="11"
          fontWeight="900"
        >
          CLUB
        </text>
        <path d="M181 240 H219" />
      </g>
    );
  }

  return (
    <g fill={ink} textAnchor="middle">
      <text
        x="200"
        y="217"
        fontSize="32"
        fontWeight="900"
        letterSpacing="-3"
      >
        J.
      </text>
      <text
        x="200"
        y="235"
        fontSize="7"
        letterSpacing="2"
      >
        OFFICIAL
      </text>
    </g>
  );
}

function ShirtPreview({
  color,
  design,
}: {
  color: ShirtColor;
  design: string;
}) {
  const reduceMotion = useReducedMotion();
  const uniqueId = useId().replace(/:/g, "");
  const lightingId = `${uniqueId}-lighting`;
  const shadowId = `${uniqueId}-shadow`;

  const designName =
    designs.find((item) => item.id === design)?.name ??
    "Selected";

  return (
    <svg
      viewBox="0 0 400 460"
      role="img"
      aria-label={`${color.label} T-shirt with ${designName} design`}
      className="mx-auto h-auto w-full max-w-[360px]"
    >
      <defs>
        <linearGradient
          id={lightingId}
          x1="0"
          y1="0"
          x2="1"
          y2="0"
        >
          <stop
            offset="0%"
            stopColor="#000"
            stopOpacity=".10"
          />
          <stop
            offset="30%"
            stopColor="#fff"
            stopOpacity=".06"
          />
          <stop
            offset="75%"
            stopColor="#fff"
            stopOpacity=".02"
          />
          <stop
            offset="100%"
            stopColor="#000"
            stopOpacity=".13"
          />
        </linearGradient>

        <filter id={shadowId}>
          <feDropShadow
            dx="0"
            dy="13"
            stdDeviation="12"
            floodOpacity=".15"
          />
        </filter>
      </defs>

      <motion.g
        key={color.id}
        initial={
          reduceMotion
            ? false
            : { opacity: 0.7, scale: 0.99 }
        }
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25 }}
        filter={`url(#${shadowId})`}
      >
        <path
          d="M142 75
             L110 91
             L47 151
             L86 216
             L126 191
             L126 388
             Q200 404 274 388
             L274 191
             L314 216
             L353 151
             L290 91
             L258 75
             Q200 102 142 75 Z"
          fill={color.fill}
          stroke="#000"
          strokeOpacity=".12"
          strokeWidth="1.5"
        />

        <path
          d="M142 75
             L110 91
             L47 151
             L86 216
             L126 191
             L126 388
             Q200 404 274 388
             L274 191
             L314 216
             L353 151
             L290 91
             L258 75
             Q200 102 142 75 Z"
          fill={`url(#${lightingId})`}
        />

        <path
          d="M164 82 Q200 130 236 82"
          fill="none"
          stroke="#000"
          strokeOpacity=".23"
          strokeWidth="7"
        />

        <path
          d="M126 191 L130 369 M274 191 L270 369"
          fill="none"
          stroke="#000"
          strokeOpacity=".07"
          strokeWidth="2"
        />

        <path
          d="M128 382 Q200 394 272 382"
          fill="none"
          stroke="#000"
          strokeOpacity=".13"
          strokeWidth="2"
        />
      </motion.g>

      <motion.g
        key={`${design}-${color.id}`}
        initial={
          reduceMotion
            ? false
            : { opacity: 0, scale: 0.9 }
        }
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        style={{ transformOrigin: "200px 225px" }}
      >
        <PrintArtwork
          design={design}
          ink={color.ink}
        />
      </motion.g>
    </svg>
  );
}

export default function CustomizationStudio() {
  const { addCustomItem } = useCart();
  const reduceMotion = useReducedMotion();

  const [feedback, setFeedback] = useState("");
  const [colorId, setColorId] = useState("ivory");
  const [designId, setDesignId] = useState("original");
  const [size, setSize] = useState("M");

  const selectedColor =
    colors.find((item) => item.id === colorId) ??
    colors[0];

  const selectedDesign =
    designs.find((item) => item.id === designId) ??
    designs[0];

  const printPrice = selectedDesign?.price ?? 0;
  const total = BASE_PRICE + printPrice;

  function reset() {
    setColorId("ivory");
    setDesignId("original");
    setSize("M");
    setFeedback("");
  }

  function addToBag() {
    const result = addCustomItem(
      size,
      selectedColor.label,
      designId,
    );

    setFeedback(result.message);
  }

  return (
    <section
      id="signature-studio"
      aria-labelledby="studio-heading"
      className="scroll-mt-24 bg-ivory py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-12 lg:px-20">
        <motion.div
          initial={
            reduceMotion ? false : { opacity: 0, y: 24 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12 md:mb-16"
        >
          <p className="mb-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-burgundy">
            <span className="h-px w-8 bg-burgundy" />
            Your Creative Space
          </p>

          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2
              id="studio-heading"
              className="font-editorial text-[clamp(3rem,6vw,6rem)] leading-[1.02] tracking-[-0.045em]"
            >
              The Design <span className="italic">Studio.</span>
            </h2>

            <p className="max-w-sm text-sm leading-7 text-noir/60">
              Select your shade, choose a signature
              graphic and watch your creation come
              together in real time.
            </p>
          </div>
        </motion.div>

        <div className="grid overflow-hidden border border-noir/10 bg-ivory lg:grid-cols-[1.05fr_0.95fr]">
          <div className="relative flex min-h-[340px] flex-col bg-[#EAE2D8] sm:min-h-[420px] lg:min-h-[500px] lg:self-start">
            <div className="flex items-start justify-between gap-4 px-5 pt-6 sm:px-8 sm:pt-8">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.23em] text-burgundy">
                  The Preview
                </p>
                <p className="mt-2 text-xs text-noir/50">
                  Front view / Digital mockup
                </p>
              </div>

              <span className="border border-noir/15 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-noir/60">
                Live
              </span>
            </div>

            <div className="flex flex-1 items-center justify-center px-4 py-6 sm:px-8">
              <ShirtPreview
                color={selectedColor}
                design={designId}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-noir/10 px-5 py-5 sm:px-8">
              <p className="text-[11px] font-medium text-noir/65">
                {selectedColor.label} / {selectedDesign?.name ?? "Print"}
              </p>

              <p className="text-[10px] text-noir/45">
                Actual fabric and print may vary
              </p>
            </div>
          </div>

          <div className="flex flex-col px-6 py-9 sm:px-10 sm:py-12 lg:px-12">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-burgundy">
                  Custom Essentials / 001
                </p>

                <h3 className="mt-4 font-editorial text-4xl leading-tight tracking-tight sm:text-5xl">
                  Signature Tee
                </h3>
              </div>

              <button
                type="button"
                onClick={reset}
                className="inline-flex min-h-11 items-center gap-2 text-xs font-medium text-burgundy transition hover:text-noir focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy"
                aria-label="Reset customization"
              >
                <RotateCcw size={16} />
                Reset
              </button>
            </div>

            <p className="mt-5 text-sm leading-7 text-noir/60">
              A relaxed unisex T-shirt with your
              choice of preset graphic print.
            </p>

            <div className="my-8 h-px bg-noir/10" />

            <fieldset>
              <legend className="mb-5 text-[11px] font-semibold uppercase tracking-[0.18em]">
                <span className="mr-3 text-burgundy">
                  01 /
                </span>
                Choose Your Color
              </legend>

              <div className="flex flex-wrap gap-5">
                {colors.map((color) => {
                  const selected = colorId === color.id;

                  return (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => {
                        setColorId(color.id);
                        setFeedback("");
                      }}
                      aria-label={`Select ${color.label}`}
                      aria-pressed={selected}
                      className="group flex min-w-14 flex-col items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy"
                    >
                      <span
                        className={`flex h-13 w-13 items-center justify-center rounded-full border-2 transition-transform group-hover:scale-105 motion-reduce:transform-none ${
                          selected
                            ? "border-burgundy"
                            : "border-transparent"
                        }`}
                      >
                        <span
                          className="flex h-10 w-10 items-center justify-center rounded-full border border-black/15"
                          style={{
                            backgroundColor: color.fill,
                          }}
                        >
                          {selected && (
                            <Check
                              size={18}
                              color={color.ink}
                              aria-hidden="true"
                            />
                          )}
                        </span>
                      </span>

                      <span
                        className={`text-[11px] ${
                          selected
                            ? "font-semibold text-burgundy"
                            : "text-noir/60"
                        }`}
                      >
                        {color.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="my-8 h-px bg-noir/10" />

            <fieldset>
              <legend className="mb-5 text-[11px] font-semibold uppercase tracking-[0.18em]">
                <span className="mr-3 text-burgundy">
                  02 /
                </span>
                Select Your Print
              </legend>

              <div className="grid grid-cols-2 gap-3">
                {designs.map((design) => {
                  const selected = designId === design.id;

                  return (
                    <button
                      key={design.id}
                      type="button"
                      onClick={() => {
                        setDesignId(design.id);
                        setFeedback("");
                      }}
                      aria-pressed={selected}
                      className={`relative flex min-h-[68px] flex-col justify-between border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy ${
                        selected
                          ? "border-burgundy bg-burgundy text-white"
                          : "border-noir/15 bg-transparent text-noir hover:border-burgundy"
                      }`}
                    >
                      {selected && (
                        <Check
                          size={16}
                          aria-hidden="true"
                          className="absolute right-3 top-3"
                        />
                      )}

                      <span className="pr-5 text-sm font-semibold">
                        {design.name}
                      </span>

                      <span className="mt-2 text-[11px] opacity-75">
                        {design.price === 0
                          ? "Included"
                          : `+ ${formatPrice(design.price)}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="my-8 h-px bg-noir/10" />

            <fieldset>
              <legend className="mb-5 text-[11px] font-semibold uppercase tracking-[0.18em]">
                <span className="mr-3 text-burgundy">
                  03 /
                </span>
                Find Your Fit
              </legend>

              <div className="flex flex-wrap gap-3">
                {sizes.map((item) => {
                  const selected = size === item;

                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        setSize(item);
                        setFeedback("");
                      }}
                      aria-pressed={selected}
                      className={`flex h-12 min-w-13 items-center justify-center border px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy ${
                        selected
                          ? "border-noir bg-noir text-ivory"
                          : "border-noir/20 bg-transparent text-noir hover:border-burgundy"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="mt-10 border-t border-noir/15 pt-8">
              <p className="mb-6 text-[10px] font-semibold uppercase tracking-[0.22em] text-burgundy">
                Your Creation / Summary
              </p>

              <div className="space-y-4 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-noir/55">
                    Base T-shirt
                  </span>
                  <span className="font-medium">
                    {formatPrice(BASE_PRICE)}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-noir/55">
                    {selectedDesign?.name ?? "Print"}
                  </span>
                  <span className="font-medium">
                    {printPrice === 0
                      ? "Included"
                      : formatPrice(printPrice)}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-noir/55">
                    Color / Size
                  </span>
                  <span className="font-medium">
                    {selectedColor.label} / {size}
                  </span>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-end justify-between gap-3 border-t border-noir/10 pt-6">
                <span className="text-xs font-semibold uppercase tracking-[0.16em]">
                  Total
                </span>

                <span className="font-editorial text-4xl text-burgundy">
                  {formatPrice(total)}
                </span>
              </div>

              <button
                type="button"
                onClick={addToBag}
                className="mt-8 flex min-h-14 w-full items-center justify-between gap-4 bg-burgundy px-6 py-4 text-xs font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-noir focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy"
              >
                <span className="inline-flex items-center gap-3">
                  <ShoppingBag size={18} />
                  Add Customized Tee to Bag
                </span>

                <ArrowUpRight size={19} />
              </button>

              <p
                role="status"
                aria-live="polite"
                className="mt-4 min-h-5 text-center text-xs font-medium text-burgundy"
              >
                {feedback}
              </p>

              <p className="mt-3 text-center text-xs leading-6 text-noir/45">
                Demo customization. Final pricing
                and availability will be confirmed
                before checkout.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-noir/10 pt-6">
          <p className="text-xs text-noir/50">
            Designed by you. Previewed by Jeanyous.
          </p>

          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-burgundy">
            Your Style / Your Signature
          </p>
        </div>
      </div>
    </section>
  );
}
