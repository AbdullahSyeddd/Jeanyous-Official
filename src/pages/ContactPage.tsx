import { useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  Clock3,
  Mail,
  MessageCircle,
  User,
  PenLine,
  ShoppingBag,
  Sparkles,
  ShieldCheck,
  Send,
} from "lucide-react";
import { Link } from "react-router";
import PageTransition from "../components/PageTransition";

const WHATSAPP_NUMBER = "923215899633";
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;
const INSTAGRAM_URL = "https://www.instagram.com/jeanyousofficials/";

function InstagramIcon({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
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
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

function WhatsAppIcon({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12.04 2a9.94 9.94 0 0 0-8.61 14.92L2 22l5.22-1.37A9.98 9.98 0 1 0 12.04 2Zm0 18.17a8.16 8.16 0 0 1-4.16-1.14l-.3-.18-3.1.81.83-3.02-.2-.31a8.17 8.17 0 1 1 6.93 3.84Zm4.48-6.12c-.24-.12-1.45-.72-1.68-.8-.23-.08-.39-.12-.56.12-.16.25-.64.8-.78.97-.14.16-.29.18-.53.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.22-1.45-1.36-1.7-.14-.24-.02-.38.1-.5.11-.11.25-.29.37-.43.12-.14.16-.25.24-.41.08-.16.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.31-.23.24-.86.84-.86 2.05 0 1.21.88 2.38 1 2.54.12.16 1.73 2.65 4.2 3.71.59.25 1.05.4 1.4.51.59.19 1.13.16 1.55.1.47-.07 1.45-.59 1.65-1.17.2-.57.2-1.06.14-1.17-.06-.1-.23-.16-.47-.28Z" />
    </svg>
  );
}

const faqs = [
  {
    question: "Do you deliver across Pakistan?",
    answer:
      "Yes, we deliver across Pakistan. Delivery charges are calculated at checkout based on your location.",
  },
  {
    question: "Can I request a custom design?",
    answer:
      "Absolutely. Visit our Custom Studio and share your design inspiration with our team through WhatsApp or Instagram to discuss your requirements.",
  },
  {
    question: "What payment methods are available?",
    answer:
      "We currently offer Cash on Delivery (COD). You can pay when your order arrives.",
  },
  {
    question: "How can I track my order?",
    answer:
      "Registered customers can check their order status through their account. Guest customers can contact us on WhatsApp with their order reference.",
  },
  {
    question: "Can I exchange or return an item?",
    answer:
      "Please contact our customer support team for assistance with exchanges and returns.",
  },
];

const fieldClass =
  "w-full rounded-sm border border-burgundy/15 bg-ivory py-4 pl-12 pr-4 text-sm text-noir outline-none transition-all duration-300 placeholder:text-neutral-400 focus:border-burgundy focus:ring-2 focus:ring-burgundy/10";

const labelClass =
  "mb-3 block text-[11px] font-bold uppercase tracking-[0.15em] text-noir";

export default function ContactPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [formError, setFormError] = useState("");

  function handleContactSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const formData = new FormData(event.currentTarget);

    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const subject = String(formData.get("subject") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();

    if (!name || !email || !subject || !message) {
      setFormError("Please complete all fields.");
      return;
    }

    const whatsappMessage = [
      "*New Jeanyous Customer Inquiry*",
      "",
      `*Name:* ${name}`,
      `*Email:* ${email}`,
      `*Subject:* ${subject}`,
      "",
      "*Message:*",
      message,
    ].join("\n");

    const whatsappUrl =
      `${WHATSAPP_URL}?text=${encodeURIComponent(whatsappMessage)}`;

    window.location.assign(whatsappUrl);
  }

  return (
    <PageTransition>

      {/* HERO SECTION - PRESERVED */}

      <section
        className="relative overflow-hidden bg-burgundy px-5 py-24 text-ivory md:px-12 md:py-32"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(21,21,21,.90), rgba(21,21,21,.62)), url(https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=1800&q=80)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="pointer-events-none absolute -right-8 top-0 select-none text-[clamp(12rem,30vw,30rem)] font-black leading-none text-white/[0.04]">
          ?
        </div>

        <div className="relative mx-auto max-w-[1280px]">
          <p className="mb-6 text-xs font-bold uppercase tracking-[0.3em]">
            Jeanyous / Customer Care
          </p>

          <h1 className="text-[clamp(3rem,9vw,9rem)] font-extrabold leading-[1.1] tracking-[-0.025em]">
            LET’S TALK
            <span className="text-[#E7B8A8]">.</span>
          </h1>

          <p className="mt-8 max-w-lg text-base leading-8 text-ivory/75">
            Have a question about your order, sizing,
            products or customization? We're here to help.
          </p>
        </div>
      </section>

      {/* CONTACT SECTION */}

      <section className="mx-auto grid max-w-[1440px] gap-12 px-5 py-20 md:px-12 md:py-28 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 lg:px-20">

        <div>
          <div className="mb-6 flex items-center gap-3 text-burgundy">
            <span className="h-px w-8 bg-burgundy" />
            <span className="text-[11px] font-bold uppercase tracking-[0.3em]">
              Here for you
            </span>
          </div>

          <h2 className="font-editorial text-5xl leading-[1.05] tracking-tight md:text-7xl">
            Let's Start a
            <br />
            <span className="italic text-burgundy">
              Conversation.
            </span>
          </h2>

          <p className="mt-6 max-w-md text-sm leading-8 text-neutral-600">
            From finding the perfect fit to creating something
            uniquely yours, we're here to make your Jeanyous
            experience personal.
          </p>

          <div className="mt-10 space-y-4">

            {/* WHATSAPP CARD */}

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-4 rounded-sm border border-burgundy/10 bg-[#F8F4ED] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-burgundy/30 hover:shadow-lg sm:gap-5 sm:p-6"
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#E4EFE5] text-[#267D45] transition-all duration-300 group-hover:bg-[#267D45] group-hover:text-white">
                <WhatsAppIcon size={27} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-base font-bold">
                  WhatsApp Support
                </h3>

                <p className="mt-1 text-sm text-neutral-600">
                  +92 321 5899633
                </p>

                <p className="mt-2 text-xs leading-5 text-neutral-500">
                  Connect directly with our team.
                </p>
              </div>

              <ArrowUpRight
                size={20}
                className="shrink-0 text-burgundy transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </a>

            {/* INSTAGRAM CARD */}

            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-4 rounded-sm border border-burgundy/10 bg-[#F8F4ED] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-burgundy/30 hover:shadow-lg sm:gap-5 sm:p-6"
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#F1E0E6] text-[#A52E63] transition-all duration-300 group-hover:bg-[#A52E63] group-hover:text-white">
                <InstagramIcon size={26} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-base font-bold">
                  Instagram
                </h3>

                <p className="mt-1 break-all text-sm text-neutral-600">
                  @jeanyousofficials
                </p>

                <p className="mt-2 text-xs leading-5 text-neutral-500">
                  Discover our latest drops and send us a DM.
                </p>
              </div>

              <ArrowUpRight
                size={20}
                className="shrink-0 text-burgundy transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </a>

            {/* CUSTOM STUDIO CARD */}

            <Link
              to="/customize"
              className="group flex items-center gap-4 rounded-sm border border-burgundy/10 bg-[#F8F4ED] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-burgundy/30 hover:shadow-lg sm:gap-5 sm:p-6"
            >
              <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-burgundy/10 text-burgundy transition-all duration-300 group-hover:bg-burgundy group-hover:text-white">
                <PenLine size={24} />

                <Sparkles
                  size={13}
                  className="absolute right-2 top-2"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-base font-bold">
                  Custom Design Requests
                </h3>

                <p className="mt-1 text-sm text-neutral-600">
                  Your inspiration. Your style.
                </p>

                <p className="mt-2 text-xs leading-5 text-neutral-500">
                  Share your ideas through our Custom Studio.
                </p>
              </div>

              <ArrowUpRight
                size={20}
                className="shrink-0 text-burgundy transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </Link>

            {/* CUSTOMER CARE CARD */}

            <div className="flex items-center gap-4 rounded-sm border border-burgundy/10 bg-[#F8F4ED] p-5 sm:gap-5 sm:p-6">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#E9E3D8] text-burgundy">
                <Clock3 size={25} />
              </div>

              <div>
                <h3 className="text-base font-bold">
                  Customer Care
                </h3>

                <p className="mt-2 text-xs leading-6 text-neutral-600">
                  Leave us a message and our team will get
                  back to you as soon as possible.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex items-center gap-3 text-neutral-500">
            <ShieldCheck
              size={21}
              className="shrink-0 text-burgundy"
            />

            <p className="text-xs leading-6">
              Always contact us through our official channels.
            </p>
          </div>
        </div>

        {/* CONTACT FORM */}

        <div className="self-start overflow-hidden rounded-sm border border-burgundy/10 bg-[#FAF6EF] shadow-[0_15px_60px_rgba(40,20,15,0.05)]">

          <div className="relative overflow-hidden bg-noir px-6 py-8 text-ivory sm:px-10 sm:py-10">

            <MessageCircle
              size={150}
              strokeWidth={0.7}
              className="pointer-events-none absolute -bottom-12 -right-5 rotate-[-15deg] text-white/[0.06]"
            />

            <div className="relative">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/5">
                <Send size={20} />
              </div>

              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.3em] text-[#D9A3AE]">
                Personal Assistance
              </p>

              <h2 className="font-editorial text-4xl leading-tight sm:text-5xl">
                Send us a message.
              </h2>

              <p className="mt-4 max-w-sm text-sm leading-7 text-ivory/60">
                Tell us what you need. We'd love to hear from you.
              </p>
            </div>
          </div>

          <form
            className="space-y-7 p-6 sm:p-10"
            onSubmit={handleContactSubmit}
          >
            <div className="grid gap-6 sm:grid-cols-2">

              <div>
                <label
                  htmlFor="contact-name"
                  className={labelClass}
                >
                  Full Name
                </label>

                <div className="relative">
                  <User
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-burgundy/60"
                  />

                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Your full name"
                    maxLength={100}
                    required
                    className={fieldClass}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className={labelClass}
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-burgundy/60"
                  />

                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    maxLength={150}
                    required
                    className={fieldClass}
                  />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className={labelClass}
              >
                How can we help?
              </label>

              <div className="relative">
                <ShoppingBag
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-burgundy/60"
                />

                <select
                  id="contact-subject"
                  name="subject"
                  defaultValue=""
                  required
                  className={`${fieldClass} cursor-pointer appearance-none pr-12`}
                >
                  <option value="" disabled>
                    Select an inquiry type
                  </option>

                  <option value="Product Inquiry">
                    Product Inquiry
                  </option>

                  <option value="Size & Fit">
                    Size & Fit
                  </option>

                  <option value="Customization">
                    Custom Design Request
                  </option>

                  <option value="Order Support">
                    Order Support
                  </option>

                  <option value="Delivery Inquiry">
                    Delivery Inquiry
                  </option>

                  <option value="Exchange & Return">
                    Exchange & Return
                  </option>

                  <option value="Other">
                    Other
                  </option>
                </select>

                <ChevronDown
                  size={17}
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-burgundy"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className={labelClass}
              >
                Your Message
              </label>

              <div className="relative">
                <PenLine
                  size={18}
                  className="pointer-events-none absolute left-4 top-[18px] text-burgundy/60"
                />

                <textarea
                  id="contact-message"
                  name="message"
                  rows={6}
                  maxLength={1000}
                  placeholder="Tell us a little more about what you need..."
                  required
                  className={`${fieldClass} min-h-[160px] resize-y`}
                />
              </div>
            </div>

            {formError && (
              <p
                role="alert"
                className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-sm bg-burgundy px-5 py-5 text-[11px] font-bold uppercase tracking-[0.15em] text-white transition-all duration-300 hover:bg-[#8b1830] hover:shadow-lg sm:px-6"
            >
              <span className="flex items-center gap-3">
                <WhatsAppIcon size={22} />
                Send via WhatsApp
              </span>

              <ArrowUpRight
                size={19}
                className="shrink-0 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </button>

            <p className="text-center text-xs leading-6 text-neutral-500">
              Your message will open in WhatsApp.
              Review it and press Send to contact our team.
            </p>

            <div className="flex items-center gap-4">
              <span className="h-px flex-1 bg-burgundy/10" />

              <span className="text-[10px] uppercase tracking-widest text-neutral-400">
                Or connect on
              </span>

              <span className="h-px flex-1 bg-burgundy/10" />
            </div>

            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-center gap-3 rounded-sm border border-burgundy/20 px-5 py-4 text-xs font-bold uppercase tracking-widest text-burgundy transition-all duration-300 hover:border-burgundy hover:bg-burgundy/5"
            >
              <InstagramIcon size={20} />

              Instagram

              <ArrowUpRight
                size={16}
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          </form>
        </div>
      </section>

      {/* FAQ SECTION */}

      <section className="bg-[#EAE2D6] px-5 py-20 md:px-12 md:py-28">

        <div className="mx-auto grid max-w-[1280px] gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">

          <div>
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-burgundy/20 text-burgundy">
              <MessageCircle size={26} />
            </div>

            <p className="mb-5 text-[11px] font-bold uppercase tracking-[0.3em] text-burgundy">
              Good to know
            </p>

            <h2 className="font-editorial text-5xl leading-tight md:text-6xl">
              A Few Good
              <br />
              <span className="italic text-burgundy">
                Questions.
              </span>
            </h2>

            <p className="mt-6 max-w-sm text-sm leading-7 text-neutral-600">
              Everything you need to know about shopping
              with Jeanyous Official.
            </p>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-burgundy hover:underline"
            >
              Still have a question?
              <ArrowUpRight size={17} />
            </a>
          </div>

          <div className="space-y-3">

            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;

              return (
                <div
                  key={faq.question}
                  className={`overflow-hidden rounded-sm border transition-colors duration-300 ${
                    isOpen
                      ? "border-burgundy/20 bg-[#FAF6EF]"
                      : "border-burgundy/10 bg-ivory/50"
                  }`}
                >
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`contact-faq-${index}`}
                      onClick={() =>
                        setOpenFaq(isOpen ? null : index)
                      }
                      className="flex w-full cursor-pointer items-center gap-4 px-5 py-5 text-left sm:px-6"
                    >
                      <span className="text-xs font-bold tracking-widest text-burgundy/50">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <span className="flex-1 text-sm font-bold sm:text-base">
                        {faq.question}
                      </span>

                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
                          isOpen
                            ? "bg-burgundy text-white"
                            : "bg-burgundy/5 text-burgundy"
                        }`}
                      >
                        <ChevronDown
                          size={17}
                          className={`transition-transform duration-300 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </span>
                    </button>
                  </h3>

                  <div
                    id={`contact-faq-${index}`}
                    aria-hidden={!isOpen}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-5 pb-6 text-sm leading-7 text-neutral-600 sm:pl-14 sm:pr-10">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}

      <section className="relative overflow-hidden bg-noir px-5 py-20 text-center text-ivory md:px-12 md:py-24">

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <span className="select-none font-editorial text-[clamp(7rem,22vw,24rem)] leading-none text-white/[0.025]">
            Jeanyous
          </span>
        </div>

        <div className="relative mx-auto max-w-3xl">

          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-white/20 text-[#E7B8A8]">
            <ShoppingBag size={25} />
          </div>

          <p className="mb-5 text-[10px] font-bold uppercase tracking-[0.35em] text-[#D9A3AE]">
            Wear your own story
          </p>

          <h2 className="font-editorial text-5xl leading-tight md:text-7xl">
            Find Your Next
            <br />
            <span className="italic text-[#E7B8A8]">
              Favorite.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-ivory/60">
            Discover everyday essentials and statement
            pieces made for your individual style.
          </p>

          <Link
            to="/collections"
            className="group mt-9 inline-flex items-center gap-6 bg-ivory px-8 py-5 text-xs font-bold uppercase tracking-widest text-noir transition-all duration-300 hover:bg-[#E7B8A8]"
          >
            Explore Collections

            <ArrowUpRight
              size={18}
              className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
            />
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}