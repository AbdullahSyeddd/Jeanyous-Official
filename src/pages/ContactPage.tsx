import { useState, type FormEvent } from "react";
import {
  ChevronDown,
  Clock3,
  Mail,
  MessageCircle,
  ArrowUpRight,
} from "lucide-react";
import { Link } from "react-router";
import PageTransition from "../components/PageTransition";

const WHATSAPP_NUMBER = "923215899633";

const faqs = [
  {
    question: "Do you deliver across Pakistan?",
    answer:
      "Yes, we deliver across Pakistan. Delivery charges are calculated at checkout based on your location.",
  },
  {
    question: "Can I customize my T-shirt?",
    answer:
      "Our customization studio allows you to preview designs, colors and sizes. Contact us on WhatsApp for custom order inquiries.",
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
  "w-full border border-burgundy/20 bg-ivory px-4 py-3.5 text-sm text-noir outline-none transition-colors focus:border-burgundy focus:ring-1 focus:ring-burgundy/20";

export default function ContactPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [formError, setFormError] = useState("");

  function handleContactSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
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
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;

    window.location.assign(whatsappUrl);
  }

  return (
    <PageTransition>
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

          <h1 className="text-[clamp(4rem,10vw,9rem)] font-extrabold leading-none tracking-[-0.075em]">
            LET'S TALK
            <span className="text-[#E7B8A8]">.</span>
          </h1>

          <p className="mt-8 max-w-lg text-base leading-8 text-ivory/75">
            Have a question about your order, sizing,
            products or customization? We're here to help.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-14 px-5 py-24 md:px-12 md:py-32 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 lg:px-20">
        <div>
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.3em] text-burgundy">
            Reach out
          </p>

          <h2 className="text-4xl font-extrabold leading-tight tracking-[-0.06em] md:text-6xl">
            WE'RE HERE
            <br />
            TO HELP.
          </h2>

          <p className="mt-6 max-w-md text-sm leading-7 text-neutral-600">
            Whether you need help choosing the right size,
            checking your order or exploring our collection,
            our customer support team is here to assist you.
          </p>

          <div className="mt-12 space-y-8">
            <div className="flex gap-5 border-b border-burgundy/10 pb-7">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-burgundy/10 text-burgundy">
                <MessageCircle size={22} />
              </div>

              <div>
                <h3 className="font-bold">
                  WhatsApp Support
                </h3>

                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-sm text-neutral-600 transition-colors hover:text-burgundy"
                >
                  +92 321 5899633
                </a>

                <p className="mt-2 text-xs text-neutral-500">
                  Chat directly with our team.
                </p>
              </div>
            </div>

            <div className="flex gap-5 border-b border-burgundy/10 pb-7">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-burgundy/10 text-burgundy">
                <Mail size={22} />
              </div>

              <div>
                <h3 className="font-bold">
                  General Inquiries
                </h3>

                <p className="mt-2 text-sm text-neutral-600">
                  Use our contact form for product,
                  order and customization inquiries.
                </p>
              </div>
            </div>

            <div className="flex gap-5 border-b border-burgundy/10 pb-7">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-burgundy/10 text-burgundy">
                <Clock3 size={22} />
              </div>

              <div>
                <h3 className="font-bold">
                  Customer Care
                </h3>

                <p className="mt-2 text-sm text-neutral-600">
                  Leave us a message and our team
                  will get back to you as soon as possible.
                </p>
              </div>
            </div>
          </div>

          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-9 inline-flex items-center gap-3 border border-burgundy px-6 py-4 text-xs font-bold uppercase tracking-widest text-burgundy transition-colors hover:bg-burgundy hover:text-white"
          >
            <MessageCircle size={18} />
            Chat on WhatsApp
            <ArrowUpRight size={17} />
          </a>
        </div>

        <div className="border border-burgundy/10 bg-[#F7F1E8] p-6 sm:p-10">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-burgundy">
            Get in touch
          </p>

          <h2 className="text-3xl font-extrabold tracking-tight">
            SEND A MESSAGE.
          </h2>

          <p className="mt-4 text-sm leading-7 text-neutral-600">
            Complete the form below to connect with
            our customer support team directly on WhatsApp.
          </p>

          <form
            className="mt-9 space-y-6"
            onSubmit={handleContactSubmit}
          >
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-2 block text-xs font-bold uppercase tracking-wider"
                >
                  Full Name
                </label>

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

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-2 block text-xs font-bold uppercase tracking-wider"
                >
                  Email Address
                </label>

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

            <div>
              <label
                htmlFor="contact-subject"
                className="mb-2 block text-xs font-bold uppercase tracking-wider"
              >
                Subject
              </label>

              <select
                id="contact-subject"
                name="subject"
                defaultValue=""
                required
                className={`${fieldClass} cursor-pointer`}
              >
                <option value="" disabled>
                  Select a topic
                </option>

                <option value="Product Inquiry">
                  Product Inquiry
                </option>

                <option value="Size & Fit">
                  Size & Fit
                </option>

                <option value="Customization">
                  Customization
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
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="mb-2 block text-xs font-bold uppercase tracking-wider"
              >
                Your Message
              </label>

              <textarea
                id="contact-message"
                name="message"
                rows={6}
                maxLength={1000}
                placeholder="Tell us how we can help..."
                required
                className={`${fieldClass} resize-y`}
              />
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
              className="flex w-full cursor-pointer items-center justify-between bg-burgundy px-6 py-4 text-xs font-bold uppercase tracking-widest text-white transition-colors duration-300 hover:bg-[#8b1830]"
            >
              <span className="flex items-center gap-3">
                <MessageCircle size={18} />
                Send via WhatsApp
              </span>

              <ArrowUpRight size={18} />
            </button>

            <p className="text-xs leading-6 text-neutral-500">
              Your message will open in WhatsApp.
              Review it and press Send to contact our team.
            </p>
          </form>
        </div>
      </section>

      <section className="bg-[#F5EBDD] px-5 py-24 md:px-12 md:py-28">
        <div className="mx-auto grid max-w-[1280px] gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
          <div>
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.3em] text-burgundy">
              Quick answers
            </p>

            <h2 className="text-4xl font-extrabold leading-tight tracking-[-0.06em] md:text-6xl">
              GOOD
              <br />
              QUESTIONS.
            </h2>

            <p className="mt-6 max-w-sm text-sm leading-7 text-neutral-600">
              Everything you need to know about
              shopping with Jeanyous Official.
            </p>
          </div>

          <div className="border-t border-burgundy/20">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;

              return (
                <div
                  key={faq.question}
                  className="border-b border-burgundy/20"
                >
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`contact-faq-${index}`}
                      onClick={() =>
                        setOpenFaq(isOpen ? null : index)
                      }
                      className="flex w-full cursor-pointer items-center justify-between gap-5 py-6 text-left text-base font-bold sm:text-lg"
                    >
                      {faq.question}

                      <ChevronDown
                        size={20}
                        className={`shrink-0 text-burgundy transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </h3>

                  <div
                    id={`contact-faq-${index}`}
                    hidden={!isOpen}
                    className="pb-7 pr-8 text-sm leading-7 text-neutral-600"
                  >
                    {faq.answer}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="px-5 py-24 text-center md:px-12">
        <h2 className="text-4xl font-extrabold tracking-[-0.06em] md:text-6xl">
          READY TO EXPLORE?
        </h2>

        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-neutral-600">
          Find your next everyday essential in the
          Jeanyous collection.
        </p>

        <Link
          to="/collections"
          className="mt-8 inline-flex items-center gap-3 bg-burgundy px-7 py-4 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-noir"
        >
          Browse Collections
          <ArrowUpRight size={18} />
        </Link>
      </section>
    </PageTransition>
  );
}