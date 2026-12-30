import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/lib/types";

export function BestSellers({ products }: { products: Product[] }) {
  return (
    <section id="collection" className="bg-neutral-50 py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold text-ink">Featured</h2>
          <p className="hidden text-sm text-neutral-600 md:block">
            Sale prices in PKR. Sizes 21 to 23.5.
          </p>
        </div>
        {products.length === 0 ? (
          <p className="mt-8 text-sm text-neutral-600">
            No featured products yet.
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
