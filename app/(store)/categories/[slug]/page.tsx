import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductCard } from "@/components/ProductCard";
import { seedCategories } from "@/lib/seed-data";
import { getCategories, getCategoryBySlug, getProductsByCategory } from "@/lib/store";

export async function generateStaticParams() {
  const categories = await getCategories();
  const slugs = categories.length
    ? categories.map((category) => category.slug)
    : seedCategories.map((category) => category.slug);

  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) {
    return { title: "Category not found" };
  }

  return {
    title: category.name,
    description: category.copy,
  };
}

export default function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <main className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Suspense fallback={<CategoryPageFallback />}>
          <CategoryPageContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}

async function CategoryPageContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [category, products] = await Promise.all([
    getCategoryBySlug(slug),
    getProductsByCategory(slug),
  ]);

  if (!category) {
    notFound();
  }

  return (
    <>
      <nav className="text-sm text-neutral-500">
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <span className="px-2">/</span>
        <span className="text-ink">{category.name}</span>
      </nav>
      <h1 className="mt-4 text-3xl font-semibold text-ink">{category.name}</h1>
      <p className="mt-2 text-sm text-neutral-600">{category.copy}</p>

      {products.length === 0 ? (
        <p className="mt-10 text-sm text-neutral-600">
          No products in this category yet.
        </p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </>
  );
}

function CategoryPageFallback() {
  return (
    <div>
      <div className="h-4 w-32 bg-neutral-100" />
      <div className="mt-4 h-8 w-48 bg-neutral-100" />
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="aspect-square bg-neutral-100" />
        <div className="aspect-square bg-neutral-100" />
        <div className="aspect-square bg-neutral-100" />
        <div className="aspect-square bg-neutral-100" />
      </div>
    </div>
  );
}
