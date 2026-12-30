import { Suspense } from "react";
import { BestSellers } from "@/components/BestSellers";
import { CategoryGrid } from "@/components/CategoryGrid";
import { Hero } from "@/components/Hero";
import { Reviews } from "@/components/Reviews";
import { SizeChart } from "@/components/SizeChart";
import { TrustBar } from "@/components/TrustBar";
import { loadCatalog } from "@/lib/store";

export default function Home() {
  return (
    <main>
      <Hero />
      <TrustBar />
      <Suspense fallback={<CatalogFallback />}>
        <CatalogSections />
      </Suspense>
      <SizeChart />
    </main>
  );
}

async function CatalogSections() {
  const { categories, products, featured } = await loadCatalog();

  return (
    <>
      <CategoryGrid categories={categories} />
      <BestSellers products={featured} />
      <Reviews products={products} />
    </>
  );
}

function CatalogFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="h-8 w-48 bg-neutral-100" />
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="aspect-square bg-neutral-100" />
        <div className="aspect-square bg-neutral-100" />
        <div className="aspect-square bg-neutral-100" />
        <div className="aspect-square bg-neutral-100" />
      </div>
    </div>
  );
}
