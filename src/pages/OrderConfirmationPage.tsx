
import { Link, useLocation } from "react-router";
import {
  ArrowRight,
  Check,
  Package,
  ShoppingBag,
} from "lucide-react";
import { formatPrice } from "../data/products";
import type { OrderResult } from "../lib/checkoutApi";

type ConfirmationState = {
  confirmedOrder: OrderResult;
  customerName: string;
  city: string;
};

export default function OrderConfirmationPage() {
  const location = useLocation();
  const state = location.state as ConfirmationState | null;

  const order =
    state?.confirmedOrder?.paymentMethod === "cod" &&
    typeof state.confirmedOrder.orderNumber === "string"
      ? state.confirmedOrder
      : null;

  if (!order) {
    return (
      <section className="mx-auto flex min-h-[75vh] max-w-[760px] flex-col items-center justify-center px-5 py-20 text-center">
        <Package
          size={52}
          strokeWidth={1.3}
          className="text-burgundy"
        />

        <h1 className="mt-8 text-4xl font-extrabold tracking-[-0.06em]">
          ORDER CONFIRMATION.
        </h1>

        <p className="mt-5 max-w-lg text-sm leading-7 text-neutral-600">
          No order receipt is available in this page session.
          If you already placed an order, check your account
          or contact the store with your order number.
        </p>

        <Link
          to="/collections"
          className="mt-8 bg-burgundy px-8 py-4 text-xs font-bold uppercase tracking-widest text-white"
        >
          Continue Shopping
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto flex min-h-[75vh] max-w-[760px] flex-col items-center justify-center px-5 py-20 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-burgundy">
        Jeanyous Official
      </p>

      <div className="mt-9 flex h-24 w-24 items-center justify-center rounded-full border border-burgundy/20 bg-burgundy/5">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-burgundy text-white">
          <Check size={32} strokeWidth={1.8} />
        </div>
      </div>

      <h1 className="mt-9 text-4xl font-extrabold tracking-[-0.06em] sm:text-5xl">
        ORDER PLACED.
      </h1>

      <p className="mt-5 max-w-lg text-base leading-8 text-neutral-600">
        Thank you, {state?.customerName}. Your Cash on Delivery
        order has been received.
      </p>

      <div className="mt-9 w-full border border-burgundy/15 bg-[#F5EBDD] p-7 text-left sm:p-9">
        <div className="flex items-start gap-4">
          <Package
            size={27}
            strokeWidth={1.5}
            className="shrink-0 text-burgundy"
          />

          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold">
              Order Confirmation
            </h2>

            <p className="mt-2 text-xs uppercase tracking-widest text-neutral-500">
              Order Number
            </p>

            <p className="mt-1 break-all text-xl font-extrabold text-burgundy">
              {order.orderNumber}
            </p>

            <p className="mt-3 text-sm text-neutral-600">
              Save this number for future reference.
            </p>
          </div>
        </div>

        <div className="mt-7 space-y-4 border-t border-burgundy/15 pt-6 text-sm">
          <div className="flex justify-between gap-4">
            <span>Delivery City</span>
            <span className="font-semibold">{state?.city}</span>
          </div>

          <div className="flex justify-between gap-4">
            <span>Subtotal</span>
            <span className="font-semibold">
              {formatPrice(order.subtotal)}
            </span>
          </div>

          <div className="flex justify-between gap-4">
            <span>Delivery Fee</span>
            <span className="font-semibold">
              {formatPrice(order.deliveryFee)}
            </span>
          </div>

          <div className="flex justify-between gap-4 border-t border-burgundy/15 pt-4 text-lg font-bold">
            <span>Total</span>
            <span className="text-burgundy">
              {formatPrice(order.total)}
            </span>
          </div>

          <div className="flex justify-between gap-4">
            <span>Payment</span>
            <span className="font-semibold">Cash on Delivery</span>
          </div>

          <div className="flex justify-between gap-4">
            <span>Order Status</span>
            <span className="font-semibold capitalize">
              {order.status}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-9 flex w-full flex-col justify-center gap-3 sm:flex-row">
        <Link
          to="/collections"
          className="inline-flex items-center justify-center gap-3 bg-burgundy px-8 py-4 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-[#5f080f]"
        >
          <ShoppingBag size={17} />
          Continue Shopping
        </Link>

        <Link
          to="/account"
          className="inline-flex items-center justify-center gap-3 border border-burgundy px-8 py-4 text-xs font-bold uppercase tracking-widest text-burgundy transition hover:bg-burgundy/5"
        >
          My Account
          <ArrowRight size={17} />
        </Link>
      </div>
    </section>
  );
}
