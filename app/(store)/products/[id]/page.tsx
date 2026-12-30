import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductCard } from "@/components/ProductCard";
import { ProductDetails } from "@/components/ProductDetails";
import { productDescription, relatedProducts } from "@/lib/catalog";
import { getProductBySlug, getProducts } from "@/lib/store";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({ id: product.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductBySlug(id);

  if (!product) {
    return { title: "Product not found" };
  }

  return {
    title: product.name,
    description: productDescription(product),
  };
}

export default function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <Suspense fallback={<ProductPageFallback />}>
          <ProductPageContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}

async function ProductPageContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, products] = await Promise.all([
    getProductBySlug(id),
    getProducts(),
  ]);

  if (!product) {
    notFound();
  }

  const related = relatedProducts(product, products);

  return (
    <>
      <nav className="text-sm text-neutral-500">
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <span className="px-2">/</span>
        <Link
          href={`/categories/${product.categorySlug}`}
          prefetch
          className="hover:text-ink"
        >
          {product.category}
        </Link>
      </nav>
      <p className="mt-2 text-sm text-ink">{product.name}</p>

      <div className="mt-8">
        <ProductDetails product={product} />
      </div>

      {related.length > 0 ? (
        <section className="mt-16 border-t border-neutral-200 pt-12">
          <h2 className="text-2xl font-semibold text-ink">You may also like</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}

function ProductPageFallback() {
  return (
    <div>
      <div className="mt-2 h-4 w-40 bg-neutral-100" />
      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="aspect-square bg-neutral-100" />
        <div className="space-y-4">
          <div className="h-4 w-24 bg-neutral-100" />
          <div className="h-8 w-64 bg-neutral-100" />
          <div className="h-6 w-40 bg-neutral-100" />
          <div className="h-20 w-full bg-neutral-100" />
        </div>
      </div>
    </div>
  );
}
