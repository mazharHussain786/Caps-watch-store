"use client";

import { useRouter } from "next/navigation";
import { CategoryForm } from "@/components/admin/CategoryForm";

export default function NewCategoryPage() {
  const router = useRouter();

  return (
    <div>
      <h2 className="text-2xl font-semibold">Add category</h2>
      <p className="mt-2 text-sm text-neutral-600">
        Add a name, short description, and thumbnail.
      </p>
      <div className="mt-6 border border-neutral-200 bg-white p-5">
        <CategoryForm onSaved={() => router.push("/admin/categories")} />
      </div>
    </div>
  );
}
