"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "nextjs-toploader/app";
import { useState } from "react";
import { toast } from "sonner";
import { useCart } from "@/components/CartProvider";
import { useStoreSettings } from "@/components/StoreSettingsProvider";
import {
  discountPercent,
  formatPkr,
  productDescription,
  sizeChart,
  type Product,
} from "@/lib/catalog";
import { colorName } from "@/lib/product-colors";

export function ProductDetails({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { codText } = useStoreSettings();
  const router = useRouter();
  const images = product.images.length > 0 ? product.images : [product.image];
  const [color, setColor] = useState(product.colors[0]);
  const [size, setSize] = useState(sizeChart[1]?.size ?? sizeChart[0].size);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(images[0]);
  const off = discountPercent(product.price, product.compareAt);

  function handleAddToCart() {
    addItem({
      productId: product.id,
      color,
      size,
      quantity,
      product,
    });
    toast.success("Added to cart", {
      description: `${product.name} · Size ${size} · Qty ${quantity}`,
      action: {
        label: "View cart",
        onClick: () => router.push("/cart"),
      },
    });
  }

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
      <div>
        <div
          className={`relative aspect-square overflow-hidden ${
            product.colorfulBg ? "bg-neutral-100" : "bg-neutral-50"
          }`}
        >
          {product.badge ? (
            <span
              className={`absolute left-4 top-4 z-10 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white ${
                product.badge === "Sale" || product.badge === "New"
                  ? "bg-red-600"
                  : "bg-ink"
              }`}
            >
              {product.badge}
            </span>
          ) : null}
          <Image
            src={activeImage}
            alt={product.name}
            width={1000}
            height={1000}
            priority
            className={`h-full w-full ${
              product.colorfulBg ? "object-cover" : "object-contain p-8"
            }`}
          />
        </div>
        {images.length > 1 ? (
          <div className="mt-3 grid grid-cols-4 gap-2">
            {images.map((image) => (
              <button
                key={image}
                type="button"
                onClick={() => setActiveImage(image)}
                className={`aspect-square overflow-hidden border ${
                  activeImage === image ? "border-ink" : "border-neutral-200"
                }`}
              >
                <Image
                  src={image}
                  alt=""
                  width={200}
                  height={200}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">
          {product.category}
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-ink">{product.name}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="text-sm text-muted line-through">
            {formatPkr(product.compareAt)}
          </span>
          <span className="text-2xl font-semibold text-ink">
            {formatPkr(product.price)}
          </span>
          <span className="text-sm font-medium text-clay">{off}% off</span>
        </div>
        <p className="mt-5 max-w-xl text-sm leading-7 text-neutral-600">
          {productDescription(product)}
        </p>

        <div className="mt-8">
          <p className="text-sm font-semibold text-ink">Color</p>
          <div className="mt-3 flex items-center gap-2">
            {product.colors.map((swatch) => (
              <button
                key={swatch}
                type="button"
                aria-label={`Select color ${colorName(swatch)}`}
                aria-pressed={color === swatch}
                onClick={() => setColor(swatch)}
                className={`h-8 w-8 rounded-full border ${
                  color === swatch
                    ? "border-ink ring-2 ring-ink ring-offset-2"
                    : "border-neutral-300"
                }`}
                style={{ backgroundColor: swatch }}
              />
            ))}
          </div>
        </div>

        <div className="mt-8">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-semibold text-ink">Size</p>
            <Link href="/#size-guide" className="text-sm text-neutral-600 underline">
              Size chart
            </Link>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {sizeChart.map((row) => (
              <button
                key={row.size}
                type="button"
                onClick={() => setSize(row.size)}
                className={`min-w-14 border px-3 py-2 text-sm ${
                  size === row.size
                    ? "border-ink bg-ink text-white"
                    : "border-neutral-300 bg-white text-ink"
                }`}
              >
                {row.size}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center border border-neutral-300">
            <button
              type="button"
              aria-label="Decrease quantity"
              className="h-11 w-11 text-lg"
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            >
              −
            </button>
            <span className="min-w-10 text-center text-sm font-medium">
              {quantity}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              className="h-11 w-11 text-lg"
              onClick={() => setQuantity((value) => value + 1)}
            >
              +
            </button>
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            className="h-11 flex-1 cursor-pointer bg-ink px-6 text-sm font-semibold text-white transition hover:bg-neutral-800 sm:flex-none"
          >
            Add to cart
          </button>
        </div>

        <ul className="mt-8 space-y-2 border-t border-neutral-200 pt-6 text-sm text-neutral-600">
          <li>{codText} across Pakistan</li>
          <li>Delivery in 2–5 days</li>
          <li>7-day easy exchange</li>
        </ul>
      </div>
    </div>
  );
}
