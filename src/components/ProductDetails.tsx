
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ShoppingBag,
  X,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import {
  formatPrice,
  type Product,
} from "../data/products";

type Props = {
  product: Product;
  onClose: () => void;
};

export default function ProductDetails({
  product,
  onClose,
}: Props) {
  const { addItem } = useCart();

  const [size, setSize] = useState("");
  const [color, setColor] = useState(
    product.colors[0] ?? "",
  );
  const [imageIndex, setImageIndex] = useState(0);
  const [message, setMessage] = useState("");

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const images = [
    product.image,
    product.secondImage,
  ].filter((image): image is string => Boolean(image));

  const soldOut = product.stock <= 0;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement;

    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const elements = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ).filter(
          (element) =>
            element.getClientRects().length > 0,
        );

        if (!elements.length) {
          event.preventDefault();
          return;
        }

        const first = elements[0];
        const last = elements[elements.length - 1];

        if (
          event.shiftKey &&
          document.activeElement === first
        ) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === last
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener(
        "keydown",
        handleKeyDown,
      );

      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus();
      }
    };
  }, [onClose]);

  useEffect(() => {
    setSize("");
    setColor(product.colors[0] ?? "");
    setImageIndex(0);
    setMessage("");
  }, [product]);

  function handleAddToCart() {
    if (soldOut) return;

    if (!size) {
      setMessage("Please select your size first.");
      return;
    }

    const result = addItem(product, size, color);
    setMessage(result.message);

    if (result.success) {
      onClose();
    }
  }

  function changeImage(direction: number) {
    setImageIndex((current) =>
      (current + direction + images.length) %
      images.length,
    );
  }

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-noir/85 p-0 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-dialog-title"
        className="relative grid h-full max-h-[100dvh] w-full max-w-6xl overflow-y-auto bg-ivory text-noir shadow-2xl sm:h-auto sm:max-h-[92dvh] lg:grid-cols-2"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center bg-ivory text-noir shadow-md transition hover:bg-burgundy hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy"
        >
          <X size={20} />
        </button>

        <div className="bg-[#E8DFD4]">
          <div className="relative">
            {images.length > 0 && (
              <img
                src={images[imageIndex]}
                alt={`${product.name} - image ${imageIndex + 1}`}
                className="aspect-[4/4] w-full object-cover sm:aspect-[4/5] lg:aspect-[3/4]"
              />
            )}

            {product.isNew && (
              <span className="absolute left-5 top-5 bg-ivory px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-noir">
                New Arrival
              </span>
            )}

            {images.length > 1 && (
              <div className="absolute bottom-5 right-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => changeImage(-1)}
                  aria-label="Previous product image"
                  className="flex h-11 w-11 items-center justify-center bg-ivory text-noir transition hover:bg-burgundy hover:text-white"
                >
                  <ArrowLeft size={18} />
                </button>

                <button
                  type="button"
                  onClick={() => changeImage(1)}
                  aria-label="Next product image"
                  className="flex h-11 w-11 items-center justify-center bg-ivory text-noir transition hover:bg-burgundy hover:text-white"
                >
                  <ArrowRight size={18} />
                </button>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 p-4">
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setImageIndex(index)}
                  aria-label={`View product image ${index + 1}`}
                  aria-pressed={imageIndex === index}
                  className={`h-20 w-16 overflow-hidden border-2 transition ${
                    imageIndex === index
                      ? "border-burgundy"
                      : "border-transparent hover:border-noir/30"
                  }`}
                >
                  <img
                    src={image}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col px-6 pb-10 pt-12 sm:px-10 sm:py-14 lg:px-14">
          <p className="mb-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-burgundy">
            <span className="h-px w-7 bg-burgundy" />
            {product.category}
          </p>

          <h2
            id="product-dialog-title"
            className="max-w-lg font-editorial text-[clamp(2.5rem,4vw,4.5rem)] leading-[1.05] tracking-[-0.04em]"
          >
            {product.name}
          </h2>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <span className="text-xl font-semibold text-burgundy">
              {formatPrice(product.price)}
            </span>

            {product.originalPrice && (
              <span className="text-sm text-noir/40 line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>

          <div className="my-7 h-px w-full bg-noir/10" />

          <p className="max-w-lg text-sm leading-8 text-noir/60">
            {product.description}
          </p>

          <fieldset className="mt-9">
            <legend className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-noir">
              Select Size <span className="text-burgundy">*</span>
            </legend>

            <div className="flex flex-wrap gap-2">
              {product.sizes.map((item) => {
                const selected = size === item;

                return (
                  <button
                    key={item}
                    type="button"
                    disabled={soldOut}
                    onClick={() => {
                      setSize(item);
                      setMessage("");
                    }}
                    aria-pressed={selected}
                    className={`min-h-12 min-w-13 border px-4 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
                      selected
                        ? "border-noir bg-noir text-ivory"
                        : "border-noir/20 text-noir hover:border-burgundy"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {product.colors.length > 0 && (
            <fieldset className="mt-8">
              <legend className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-noir">
                Select Color
              </legend>

              <div className="flex flex-wrap gap-2">
                {product.colors.map((item) => {
                  const selected = color === item;

                  return (
                    <button
                      key={item}
                      type="button"
                      disabled={soldOut}
                      onClick={() => {
                        setColor(item);
                        setMessage("");
                      }}
                      aria-pressed={selected}
                      className={`min-h-11 border px-4 py-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
                        selected
                          ? "border-burgundy bg-burgundy text-white"
                          : "border-noir/20 text-noir hover:border-burgundy"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          <div className="mt-9 flex items-center gap-2 text-xs">
            {soldOut ? (
              <span className="font-semibold text-red-700">
                Currently out of stock
              </span>
            ) : (
              <>
                <Check
                  size={17}
                  className="text-burgundy"
                  aria-hidden="true"
                />
                <span className="text-noir/65">
                  Available in demo inventory
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={soldOut}
            className="mt-6 flex min-h-14 w-full items-center justify-center gap-3 bg-burgundy px-6 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-noir disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingBag size={19} />
            {soldOut ? "Sold Out" : "Add to Bag"}
          </button>

          <p
            role="status"
            aria-live="polite"
            className="mt-3 min-h-5 text-sm font-medium text-burgundy"
          >
            {message}
          </p>

          <div className="mt-6 border-t border-noir/10 pt-5">
            <p className="text-xs leading-6 text-noir/50">
              Prices and stock are demo data.
              Real orders and checkout are not
              enabled yet.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
