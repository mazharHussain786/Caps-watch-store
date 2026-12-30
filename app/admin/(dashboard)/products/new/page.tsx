"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ProductForm } from "@/components/admin/ProductForm";
import type { Category } from "@/lib/types";

export default function NewProductPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[] | null>(null);

  useEffect(() => {
    fetch("/api/admin/categories?all=1")
      .then((response) => response.json())
      .then((data: { items: Category[] }) => setCategories(data.items ?? []))
      .catch(() => setCategories([]));
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-semibold">Add product</h2>
      <p className="mt-2 text-sm text-neutral-600">
        Upload one or more photos, then save the product details.
      </p>
      <div className="mt-6 border border-neutral-200 bg-white p-5">
        {categories === null ? (
          <p className="text-sm text-neutral-600">Loading categories...</p>
        ) : categories.length === 0 ? (
          <p className="text-sm text-neutral-600">
            Add a category first, then create products.
          </p>
        ) : (
          <ProductForm
            categories={categories}
            onSaved={() => router.push("/admin/products")}
          />
        )}
      </div>
    </div>
  );
}
