"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ProductForm } from "@/components/admin/ProductForm";
import type { AdminProduct, Category } from "@/lib/types";

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [categories, setCategories] = useState<Category[]>([]);
  const [product, setProduct] = useState<AdminProduct | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch(`/api/admin/products/${params.id}`).then((response) => response.json()),
      fetch("/api/admin/categories?all=1").then((response) => response.json()),
    ])
      .then(([productData, categoryData]) => {
        if (!productData.product) {
          setMissing(true);
          return;
        }
        setProduct(productData.product);
        setCategories(categoryData.items ?? []);
      })
      .catch(() => setMissing(true));
  }, [params.id]);

  if (missing) {
    return <p className="text-sm text-neutral-600">Product not found.</p>;
  }

  if (!product) {
    return <div className="h-40 bg-white" />;
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold">Edit product</h2>
      <div className="mt-6 border border-neutral-200 bg-white p-5">
        <ProductForm
          categories={categories}
          product={product}
          onSaved={() => router.push("/admin/products")}
        />
      </div>
    </div>
  );
}
