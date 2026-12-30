import Image from "next/image";
import Link from "next/link";
import {
  discountPercent,
  formatPkr,
  type Product,
} from "@/lib/catalog";

export function ProductCard({ product }: { product: Product }) {
  const off = discountPercent(product.price, product.compareAt);

  return (
    <article className="group flex flex-col">
      <Link href={`/products/${product.id}`} className="block">
        <div
          className={`relative aspect-square overflow-hidden ${
            product.colorfulBg ? "bg-neutral-100" : "bg-white"
          }`}
        >
          {product.badge ? (
            <span
              className={`absolute left-3 top-3 z-10 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white ${
                product.badge === "Sale" || product.badge === "New"
                  ? "bg-red-600"
                  : "bg-ink"
              }`}
            >
              {product.badge}
            </span>
          ) : null}
          <Image
            src={product.image}
            alt={product.name}
            width={800}
            height={800}
            className={`h-full w-full transition duration-300 group-hover:scale-[1.03] ${
              product.colorfulBg
                ? "object-cover"
                : "object-contain p-4"
            }`}
          />
        </div>
        <div className="pt-3">
          <h3 className="text-sm font-medium text-ink">{product.name}</h3>
          <div className="mt-1 flex items-center gap-2 text-sm">
            <span className="text-muted line-through">
              {formatPkr(product.compareAt)}
            </span>
            <span className="font-semibold text-ink">{formatPkr(product.price)}</span>
            <span className="text-xs text-clay">{off}% off</span>
          </div>
        </div>
      </Link>
      <div className="mt-2 flex items-center gap-1.5" aria-label={`${product.name} colors`}>
        {product.colors.map((color) => (
          <span
            key={color}
            className="h-4 w-4 rounded-full border border-neutral-300"
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
    </article>
  );
}
