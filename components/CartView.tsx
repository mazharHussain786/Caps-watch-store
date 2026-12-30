"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useCart } from "@/components/CartProvider";
import { useStoreSettings } from "@/components/StoreSettingsProvider";
import {
  cartLineKey,
  cartSubtotal,
  resolveCartLines,
  type CartItem,
} from "@/lib/cart";
import { formatPkr } from "@/lib/catalog";
import { colorName } from "@/lib/product-colors";
import { whatsappOrderUrl } from "@/lib/whatsapp";

export function CartView() {
  const { items, products, productsReady, updateQuantity, removeItem } = useCart();
  const { codText, deliveryCharges } = useStoreSettings();
  const [pendingRemove, setPendingRemove] = useState<{
    item: CartItem;
    name: string;
  } | null>(null);

  const lines = resolveCartLines(items, products);
  const subtotal = cartSubtotal(lines);
  const total = subtotal + deliveryCharges;

  if (!productsReady) {
    return (
      <div className="py-16">
        <h1 className="text-3xl font-semibold text-ink">Your cart</h1>
        <p className="mt-3 text-sm text-neutral-600">Loading cart...</p>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="py-16">
        <h1 className="text-3xl font-semibold text-ink">Your cart</h1>
        <p className="mt-3 text-sm text-neutral-600">Your cart is empty.</p>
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
      <h1 className="text-3xl font-semibold text-ink">Your cart</h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
        <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
          {lines.map(({ item, product }) => (
            <li key={cartLineKey(item)} className="flex gap-4 py-5">
              <Link
                href={`/products/${product.id}`}
                className={`relative h-24 w-24 shrink-0 overflow-hidden ${
                  product.colorfulBg ? "bg-neutral-100" : "bg-neutral-50"
                }`}
              >
                <Image
                  src={product.image}
                  alt={product.name}
                  width={200}
                  height={200}
                  className={`h-full w-full ${
                    product.colorfulBg ? "object-cover" : "object-contain p-2"
                  }`}
                />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Link
                      href={`/products/${product.id}`}
                      className="text-sm font-medium text-ink"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-1 flex items-center gap-2 text-sm text-neutral-600">
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-neutral-300"
                        style={{ backgroundColor: item.color }}
                      />
                      {colorName(item.color)} · Size {item.size}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-ink">
                    {formatPkr(product.price * item.quantity)}
                  </p>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center border border-neutral-300">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${product.name}`}
                      className="h-9 w-9"
                      onClick={() => {
                        if (item.quantity <= 1) {
                          setPendingRemove({ item, name: product.name });
                          return;
                        }
                        updateQuantity(item, item.quantity - 1);
                      }}
                    >
                      −
                    </button>
                    <span className="min-w-8 text-center text-sm">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${product.name}`}
                      className="h-9 w-9"
                      onClick={() =>
                        updateQuantity(item, item.quantity + 1)
                      }
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    className="text-sm text-neutral-600 underline"
                    onClick={() =>
                      setPendingRemove({ item, name: product.name })
                    }
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit border border-neutral-200 p-5">
          <p className="text-sm font-semibold text-ink">Order summary</p>
          <div className="mt-4 space-y-2 text-sm">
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
            <div className="flex items-center justify-between">
              <span className="font-semibold text-ink">Total</span>
              <span className="font-semibold text-ink">{formatPkr(total)}</span>
            </div>
          </div>
          <p className="mt-3 text-sm text-neutral-600">{codText}</p>
          <Link
            href="/checkout"
            className="mt-5 inline-flex h-11 w-full cursor-pointer items-center justify-center bg-ink text-sm font-semibold text-white transition hover:bg-neutral-800"
          >
            Checkout
          </Link>
          <a
            href={whatsappOrderUrl(lines, { deliveryCharges, codText })}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex h-11 w-full cursor-pointer items-center justify-center bg-[#128C7E] text-sm font-semibold text-white transition hover:bg-[#0e7368]"
          >
            Order on WhatsApp
          </a>
          <Link
            href="/#collection"
            className="mt-3 inline-flex text-sm text-neutral-600 underline"
          >
            Continue shopping
          </Link>
        </aside>
      </div>

      <ConfirmDialog
        open={Boolean(pendingRemove)}
        title="Remove from cart?"
        message={
          pendingRemove
            ? `"${pendingRemove.name}" will be removed from your cart.`
            : ""
        }
        confirmLabel="Remove"
        onCancel={() => setPendingRemove(null)}
        onConfirm={() => {
          if (!pendingRemove) return;
          removeItem(pendingRemove.item);
          setPendingRemove(null);
        }}
      />
    </div>
  );
}
