"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useCart } from "@/components/CartProvider";
import { useStoreSettings } from "@/components/StoreSettingsProvider";
import {
  cartLineKey,
  cartOrderItems,
  cartSubtotal,
  resolveCartLines,
} from "@/lib/cart";
import { formatPkr } from "@/lib/catalog";
import type { Order } from "@/lib/types";

export function CheckoutForm() {
  const { items, productsReady, clearCart } = useCart();
  const { codText, deliveryCharges } = useStoreSettings();
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, isValid },
  } = useForm<{
    name: string;
    city: string;
    address: string;
    phone: string;
  }>({
    mode: "onChange",
    defaultValues: { name: "", city: "", address: "", phone: "" },
  });
  const lines = resolveCartLines(items);
  const subtotal = cartSubtotal(lines);
  const total = subtotal + deliveryCharges;

  if (!productsReady) {
    return (
      <div className="py-16">
        <h1 className="text-3xl font-semibold text-ink">Checkout</h1>
        <p className="mt-3 text-sm text-neutral-600">Loading checkout...</p>
      </div>
    );
  }

  async function onSubmit(values: {
    name: string;
    city: string;
    address: string;
    phone: string;
  }) {
    setError("");

    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: values.name,
        phone: values.phone,
        city: values.city,
        address: values.address,
        items: cartOrderItems(items),
      }),
    });
    const data = (await response.json()) as { error?: string; order?: Order };

    if (!response.ok || !data.order) {
      setError(data.error ?? "Could not place order.");
      return;
    }

    clearCart();
    setPlacedOrder(data.order);
    toast.success("Order placed", {
      description: `Order ${data.order.orderNumber} is pending confirmation.`,
    });
  }

  if (placedOrder) {
    return (
      <div className="py-16">
        <h1 className="text-3xl font-semibold text-ink">Order placed</h1>
        <p className="mt-3 text-sm text-neutral-600">
          Thank you. Your order number is{" "}
          <span className="font-semibold text-ink">{placedOrder.orderNumber}</span>.
          We will confirm it on {placedOrder.customer.phone}.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/track"
            className="inline-flex cursor-pointer bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
          >
            Track order
          </Link>
          <Link
            href="/#collection"
            className="inline-flex cursor-pointer border border-neutral-300 px-5 py-3 text-sm font-semibold text-ink"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="py-16">
        <h1 className="text-3xl font-semibold text-ink">Checkout</h1>
        <p className="mt-3 text-sm text-neutral-600">
          Your cart is empty. Add a cap before placing an order.
        </p>
        <Link
          href="/#collection"
          className="mt-6 inline-flex cursor-pointer bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="py-10">
      <h1 className="text-3xl font-semibold text-ink">Checkout</h1>
      <p className="mt-2 text-sm text-neutral-600">
        Name, city, shipping address, and phone number are required. Payment: {codText}
      </p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <label className="block">
            <span className="text-sm font-semibold text-ink">Name</span>
            <input
              type="text"
              autoComplete="name"
              {...register("name", { required: true })}
              className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm text-ink outline-none focus:border-ink"
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-ink">City</span>
            <input
              type="text"
              autoComplete="address-level2"
              {...register("city", { required: true })}
              className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm text-ink outline-none focus:border-ink"
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-ink">
              Shipping address
            </span>
            <textarea
              rows={4}
              autoComplete="street-address"
              {...register("address", { required: true })}
              className="mt-2 w-full border border-neutral-300 px-3 py-2 text-sm text-ink outline-none focus:border-ink"
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-ink">Phone number</span>
            <input
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              placeholder="03XXXXXXXXX"
              {...register("phone", { required: true })}
              className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm text-ink outline-none focus:border-ink"
            />
          </label>

          {error ? <p className="text-sm text-clay">{error}</p> : null}

          <button
            type="submit"
            disabled={isSubmitting || !isValid}
            className="h-11 w-full cursor-pointer bg-ink text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-60 sm:w-auto sm:px-8"
          >
            {isSubmitting ? "Placing order..." : "Place order"}
          </button>
        </form>

        <aside className="h-fit border border-neutral-200 p-5">
          <p className="text-sm font-semibold text-ink">Order summary</p>
          <ul className="mt-4 space-y-3">
            {lines.map(({ item, product }) => (
              <li
                key={cartLineKey(item)}
                className="flex items-start justify-between gap-3 text-sm"
              >
                <span className="text-neutral-600">
                  {product.name} · Size {item.size} · Qty {item.quantity}
                </span>
                <span className="shrink-0 font-semibold text-ink">
                  {formatPkr(product.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-2 border-t border-neutral-200 pt-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-neutral-600">Subtotal</span>
              <span className="font-semibold text-ink">{formatPkr(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-neutral-600">Delivery charges</span>
              <span className="font-semibold text-ink">
                {deliveryCharges === 0 ? "Free" : formatPkr(deliveryCharges)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="font-semibold text-ink">Total</span>
              <span className="font-semibold text-ink">{formatPkr(total)}</span>
            </div>
            <p className="pt-1 text-neutral-600">{codText}</p>
          </div>
          <Link
            href="/cart"
            className="mt-4 inline-flex text-sm text-neutral-600 underline"
          >
            Back to cart
          </Link>
        </aside>
      </div>
    </div>
  );
}
