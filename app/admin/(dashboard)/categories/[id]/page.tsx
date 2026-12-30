"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CategoryForm } from "@/components/admin/CategoryForm";
import type { Category } from "@/lib/types";

export default function EditCategoryPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [category, setCategory] = useState<Category | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    fetch(`/api/admin/categories/${params.id}`)
      .then((response) => response.json())
      .then((data: { category?: Category }) => {
        if (!data.category) {
          setMissing(true);
          return;
        }
        setCategory(data.category);
      })
      .catch(() => setMissing(true));
  }, [params.id]);

  if (missing) {
    return <p className="text-sm text-neutral-600">Category not found.</p>;
  }

  if (!category) {
    return <div className="h-40 bg-white" />;
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold">Edit category</h2>
      <div className="mt-6 border border-neutral-200 bg-white p-5">
        <CategoryForm
          category={category}
          onSaved={() => router.push("/admin/categories")}
        />
      </div>
    </div>
  );
}
