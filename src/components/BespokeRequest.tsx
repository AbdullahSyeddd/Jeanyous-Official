
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ImagePlus,
  MessageCircle,
  Upload,
  X,
  Check,
  Shirt,
  MessagesSquare,
  Share2,
} from "lucide-react";

const articles = [
  "T-Shirt",
  "Hoodie",
  "Sweatshirt",
  "Jersey",
  "Shirt",
  "Other",
];

const WHATSAPP = "923215899633";
const INSTAGRAM =
  "https://ig.me/m/jeanyousofficials";

export default function BespokeRequest() {
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [article, setArticle] = useState("T-Shirt");
  const [details, setDetails] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  function selectImage(image?: File) {
    if (!image) return;

    if (
      !["image/jpeg", "image/png", "image/webp"].includes(
        image.type
      )
    ) {
      setFeedback("Please select a JPG, PNG or WEBP image.");
      return;
    }

    if (image.size > 10 * 1024 * 1024) {
      setFeedback("Please select an image smaller than 10 MB.");
      return;
    }

    setFile(image);
    setFeedback("");
  }

  function removeImage() {
    setFile(null);
    setFeedback("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function getMessage() {
    return [
      "Hello Jeanyous!",
      "",
      "I would like to discuss a custom design.",
      `Article: ${article}`,
      `Requirements: ${details.trim() || "To be discussed"}`,
      file
        ? "I have a reference image that I will attach here."
        : "I would like to discuss my design idea.",
      "",
      "Please let me know the pricing and availability.",
    ].join("\n");
  }

  function openWhatsApp() {
    window.open(
      `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
        getMessage()
      )}`,
      "_blank",
      "noopener,noreferrer"
    );

    setFeedback(
      file
        ? "WhatsApp opened. Attach your selected reference image in the chat and press Send."
        : "WhatsApp opened. Send the prepared message to start your consultation."
    );
  }

  function openInstagram() {
    window.open(
      INSTAGRAM,
      "_blank",
      "noopener,noreferrer"
    );

    setFeedback(
      "Instagram opened. Send your reference image and design requirements in the conversation."
    );
  }

    async function shareImage() {
  if (!file) {
    setFeedback("Please select a reference image first.");
    return;
  }

  const data = {
    files: [file],
    text: getMessage(),
  };

  try {
    if (navigator.share && navigator.canShare?.(data)) {
      await navigator.share(data);
      setFeedback(
        "Sharing completed. Check your selected conversation."
      );
    } else {
      setFeedback(
        "Direct image sharing is unavailable on this browser. Please use WhatsApp or Instagram below."
      );
    }
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return;
    }

    setFeedback(
      "Unable to share. Please use WhatsApp or Instagram below."
    );
  }
}

  return (
    <section
      id="customize"
      className="scroll-mt-24 bg-ivory text-noir"
    >
      <div className="mx-auto max-w-[1440px] px-5 py-16 md:px-12 md:py-24 lg:px-20">

        {/* Section heading */}

        <div className="mb-12 grid gap-6 lg:grid-cols-[1fr_380px] lg:items-end">
          <div>
            <p className="mb-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-burgundy">
              <span className="h-px w-8 bg-burgundy" />
              The Bespoke Experience
            </p>

            <h2 className="font-editorial text-[clamp(3rem,6vw,6rem)] leading-[1.05] tracking-[-0.035em]">
              Inspired by you.
              <br />
              <span className="italic text-burgundy">
                Created for you.
              </span>
            </h2>
          </div>

          <p className="text-sm leading-8 text-noir/65 md:text-base">
            Found something you love on Pinterest,
            Instagram or anywhere else? Share your
            inspiration with us and let's explore how
            we can make it yours.
          </p>
        </div>

        {/* Main customization request */}

        <div className="grid border border-noir/10 lg:grid-cols-[0.95fr_1.05fr]">

          {/* Image upload panel */}

          <div className="flex flex-col bg-[#EAE2D8] p-6 sm:p-10 lg:p-12">
            <div className="mb-7 flex items-center justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-burgundy">
                  Step 01 / Inspiration
                </p>

                <h3 className="mt-3 font-editorial text-3xl sm:text-4xl">
                  Show us your idea.
                </h3>
              </div>

              <ImagePlus
                size={28}
                strokeWidth={1.4}
                className="shrink-0 text-burgundy"
              />
            </div>

            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(event) =>
                selectImage(event.target.files?.[0])
              }
            />

            <div
              onDragOver={(event) => {
                event.preventDefault();
              }}
              onDrop={(event) => {
                event.preventDefault();
                selectImage(event.dataTransfer.files[0]);
              }}
              className="relative flex min-h-[320px] flex-1 flex-col items-center justify-center overflow-hidden border border-dashed border-noir/25 bg-ivory/60 p-6 sm:min-h-[400px]"
            >
              {preview ? (
                <>
                  <img
                    src={preview}
                    alt="Your custom design reference"
                    className="max-h-[420px] w-full object-contain"
                  />

                  <button
                    type="button"
                    onClick={removeImage}
                    aria-label="Remove reference image"
                    className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-noir text-white transition hover:bg-burgundy"
                  >
                    <X size={18} />
                  </button>
                </>
              ) : (
                <div className="text-center">
                  <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-burgundy/20 text-burgundy">
                    <Upload size={30} strokeWidth={1.4} />
                  </div>

                  <h4 className="font-editorial text-2xl">
                    Upload your inspiration
                  </h4>

                  <p className="mx-auto mt-3 max-w-[260px] text-xs leading-6 text-noir/55">
                    Pinterest references, artwork,
                    clothing designs or your own ideas.
                  </p>

                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="mt-6 bg-noir px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-burgundy"
                  >
                    Browse Images
                  </button>

                  <p className="mt-5 text-[10px] text-noir/45">
                    JPG, PNG, WEBP / Maximum 10 MB
                  </p>
                </div>
              )}
            </div>

            {file && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2 text-xs text-burgundy">
                  <Check size={16} className="shrink-0" />
                  <span className="break-all">{file.name}</span>
                </span>

                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="border-b border-burgundy text-xs font-semibold text-burgundy"
                >
                  Replace image
                </button>
              </div>
            )}

            <p className="mt-6 text-xs leading-6 text-noir/50">
              Your reference stays on your device until
              you choose to share it.
            </p>
          </div>

          {/* Design details panel */}

          <div className="p-6 sm:p-10 lg:p-12">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-burgundy">
              Step 02 / Your Vision
            </p>

            <h3 className="mt-3 font-editorial text-3xl sm:text-4xl">
              Make it personal.
            </h3>

            <p className="mt-4 text-sm leading-7 text-noir/60">
              Tell us what you have in mind. We'll discuss
              the possibilities, pricing and details with you.
            </p>

            <fieldset className="mt-8">
              <legend className="mb-4 text-[11px] font-semibold uppercase tracking-[0.15em]">
                Select Article Type
              </legend>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {articles.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={article === item}
                    onClick={() => setArticle(item)}
                    className={`min-h-12 border px-3 py-3 text-xs font-semibold transition-colors ${
                      article === item
                        ? "border-burgundy bg-burgundy text-white"
                        : "border-noir/15 hover:border-burgundy"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-8">
              <label
                htmlFor="bespoke-details"
                className="mb-4 block text-[11px] font-semibold uppercase tracking-[0.15em]"
              >
                Your Design Requirements
              </label>

              <textarea
                id="bespoke-details"
                value={details}
                maxLength={1000}
                onChange={(event) =>
                  setDetails(event.target.value)
                }
                placeholder="Preferred color, size, fabric, print placement or anything else you'd like us to know..."
                rows={5}
                className="w-full resize-y border border-noir/15 bg-transparent p-4 text-sm leading-7 outline-none transition focus:border-burgundy"
              />

              <p className="mt-2 text-right text-[10px] text-noir/45">
                {details.length}/1000
              </p>
            </div>

            <div className="mt-8 border-t border-noir/10 pt-7">
              <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-burgundy">
                Step 03 / Let's Talk
              </p>

              <button
  type="button"
  onClick={shareImage}
  disabled={!file}
  className="flex min-h-16 w-full items-center justify-between gap-3 bg-burgundy px-6 py-5 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#8b1830] disabled:cursor-not-allowed disabled:opacity-50"
>
  <span className="flex items-center gap-3">
    <Share2 size={21} />
    Share Design & Requirements
  </span>

  <ArrowUpRight size={19} />
</button>

<p className="mt-3 text-xs leading-6 text-noir/55">
  Share your reference image and design details using
  your preferred messaging app, where supported.
</p>

<div className="my-6 flex items-center gap-4">
  <span className="h-px flex-1 bg-noir/10" />

  <span className="text-[10px] font-semibold uppercase tracking-widest text-noir/45">
    Or contact us directly
  </span>

  <span className="h-px flex-1 bg-noir/10" />
</div>

<div className="grid gap-3 sm:grid-cols-2">
  <button
    type="button"
    onClick={openWhatsApp}
    className="flex min-h-14 items-center justify-between gap-3 border border-[#25D366]/40 px-5 py-4 text-xs font-semibold uppercase tracking-wider transition hover:bg-[#25D366]/10"
  >
    <span className="flex items-center gap-3">
      <MessageCircle
        size={21}
        className="text-[#128C7E]"
      />
      WhatsApp
    </span>

    <ArrowUpRight size={17} />
  </button>

  <button
    type="button"
    onClick={openInstagram}
    className="flex min-h-14 items-center justify-between gap-3 border border-noir/20 px-5 py-4 text-xs font-semibold uppercase tracking-wider transition hover:bg-noir/5"
  >
    <span className="flex items-center gap-3">
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#C13584"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle
          cx="17.5"
          cy="6.5"
          r="0.8"
          fill="#C13584"
        />
      </svg>

      Instagram
    </span>

    <ArrowUpRight size={17} />
  </button>
</div>

              <p
                role="status"
                aria-live="polite"
                className="mt-4 text-xs leading-6 text-burgundy"
              >
                {feedback}
              </p>

              <p className="mt-3 text-xs leading-6 text-noir/50">
                No account required. Custom pricing and
                availability are confirmed during consultation.
              </p>
            </div>
          </div>
        </div>

        {/* How it works */}

        <div className="mt-20">
          <p className="text-center text-[10px] font-semibold uppercase tracking-[0.25em] text-burgundy">
            From Inspiration to Creation
          </p>

          <h2 className="mt-4 text-center font-editorial text-4xl md:text-5xl">
            How It Works.
          </h2>

          <div className="mt-10 grid border-y border-noir/10 md:grid-cols-3">
            {[
              {
                number: "01",
                icon: ImagePlus,
                title: "Share Your Inspiration",
                description:
                  "Choose a reference image or tell us about the design you have in mind.",
              },
              {
                number: "02",
                icon: MessagesSquare,
                title: "Discuss Your Design",
                description:
                  "Connect with our team to discuss colors, fabric, fit, printing and pricing.",
              },
              {
                number: "03",
                icon: Shirt,
                title: "Make It Yours",
                description:
                  "Finalize your design and confirm your personalized article with our team.",
              },
            ].map((step) => (
              <div
                key={step.number}
                className="relative border-b border-noir/10 px-7 py-10 last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0"
              >
                <span className="absolute right-7 top-7 font-editorial text-5xl text-burgundy/10">
                  {step.number}
                </span>

                <step.icon
                  size={29}
                  strokeWidth={1.4}
                  className="text-burgundy"
                />

                <h3 className="mt-6 font-editorial text-2xl">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-noir/60">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Frequently asked questions */}

        <div className="mt-20 grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-burgundy">
              Good to Know
            </p>

            <h2 className="mt-4 font-editorial text-4xl md:text-5xl">
              Your Questions.
              <br />
              <span className="italic text-burgundy">
                Answered.
              </span>
            </h2>
          </div>

          <div className="border-t border-noir/15">
            {[
              {
                question: "Can I share a design from Pinterest?",
                answer:
                  "Yes. Share your reference image with us. Our team will discuss whether the design can be produced and whether any permissions are required.",
              },
              {
                question: "How much does a custom article cost?",
                answer:
                  "Pricing depends on the article, fabric, design complexity and printing requirements. Our team will provide a quote before you confirm.",
              },
              {
                question: "Can I customize something other than a T-shirt?",
                answer:
                  "You can request different article types. Our team will confirm the available customization options during consultation.",
              },
              {
                question: "Do I need an account to request a design?",
                answer:
                  "No. You can contact us directly through WhatsApp or Instagram without creating an account.",
              },
            ].map((item) => (
              <details
                key={item.question}
                className="group border-b border-noir/15 py-6"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-sm font-semibold [&::-webkit-details-marker]:hidden">
                  {item.question}

                  <span className="text-xl font-normal text-burgundy transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>

                <p className="mt-4 pr-6 text-sm leading-7 text-noir/60">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
