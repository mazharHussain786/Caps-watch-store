"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ListPager } from "@/components/admin/ListPager";
import { SearchBar } from "@/components/admin/SearchBar";
import type { AdminCategory, PagedResult } from "@/lib/types";

export default function AdminCategoriesPage() {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [error, setError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<AdminCategory | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [data, setData] = useState<PagedResult<AdminCategory> | null>(null);

  useEffect(() => {
    const params = new URLSearchParams({
      q: search,
      page: String(page),
      limit: "8",
    });

    fetch(`/api/admin/categories?${params}`)
      .then((response) => response.json())
      .then((result: PagedResult<AdminCategory>) => setData(result))
      .catch(() => undefined);
  }, [page, search, reload]);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    setError("");
    const response = await fetch(`/api/admin/categories/${pendingDelete.id}`, {
      method: "DELETE",
    });
    const result = (await response.json()) as { error?: string };
    setDeleting(false);
    if (!response.ok) {
      setPendingDelete(null);
      setError(result.error ?? "Could not delete category.");
      return;
    }
    setPendingDelete(null);
    setReload((value) => value + 1);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold">Categories</h2>
        <Link
          href="/admin/categories/new"
          className="bg-ink px-4 py-2 text-sm font-semibold text-white"
        >
          Add category
        </Link>
      </div>

      <SearchBar
        value={query}
        onChange={setQuery}
        placeholder="Search categories"
        onSearch={() => {
          setPage(1);
          setSearch(query.trim());
        }}
      />

      {error ? <p className="mt-4 text-sm text-clay">{error}</p> : null}

      {!data ? (
        <div className="mt-6 h-64 border border-neutral-200 bg-white" />
      ) : (
      <>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {data.items.map((category) => (
          <article
            key={category.id}
            className="flex items-center gap-4 border border-neutral-200 bg-white p-4"
          >
            <div className="h-16 w-16 overflow-hidden rounded-full bg-neutral-100">
              <Image
                src={category.image}
                alt={category.name}
                width={64}
                height={64}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-medium">{category.name}</h3>
              <p className="text-sm text-neutral-600">{category.copy}</p>
              <p className="mt-1 text-xs text-neutral-500">
                {category.productCount}{" "}
                {category.productCount === 1 ? "product" : "products"}
              </p>
            </div>
            <div className="flex flex-col items-end gap-2 text-sm">
              <Link href={`/admin/categories/${category.id}`} className="underline">
                Edit
              </Link>
              <button
                type="button"
                className="text-clay underline"
                onClick={() => setPendingDelete(category)}
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>

      {data.items.length === 0 ? (
        <p className="mt-6 text-sm text-neutral-600">No categories found.</p>
      ) : null}

        <ListPager
          page={data.page}
          pages={data.pages}
          total={data.total}
          onPage={setPage}
        />
      </>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete category?"
        message={
          pendingDelete
            ? `"${pendingDelete.name}" will be removed. Move or delete its products first if it still has any.`
            : ""
        }
        pending={deleting}
        onCancel={() => {
          if (!deleting) setPendingDelete(null);
        }}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
