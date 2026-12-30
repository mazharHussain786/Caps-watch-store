"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ListPager } from "@/components/admin/ListPager";
import { SearchBar } from "@/components/admin/SearchBar";
import { formatPkr } from "@/lib/catalog";
import type { AdminProduct, PagedResult } from "@/lib/types";

export default function AdminProductsPage() {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [error, setError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<AdminProduct | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [data, setData] = useState<PagedResult<AdminProduct> | null>(null);

  useEffect(() => {
    const params = new URLSearchParams({
      q: search,
      page: String(page),
      limit: "8",
    });

    fetch(`/api/admin/products?${params}`)
      .then((response) => response.json())
      .then((result: PagedResult<AdminProduct>) => setData(result))
      .catch(() => undefined);
  }, [page, search, reload]);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    setError("");
    const response = await fetch(`/api/admin/products/${pendingDelete.mongoId}`, {
      method: "DELETE",
    });
    setDeleting(false);
    if (!response.ok) {
      setError("Could not delete this product.");
      return;
    }
    setPendingDelete(null);
    setReload((value) => value + 1);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold">Products</h2>
        <Link
          href="/admin/products/new"
          className="bg-ink px-4 py-2 text-sm font-semibold text-white"
        >
          Add product
        </Link>
      </div>

      <SearchBar
        value={query}
        onChange={setQuery}
        placeholder="Search products"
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
      <div className="mt-6 overflow-x-auto border border-neutral-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-500">
            <tr>
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Featured</th>
              <th className="px-4 py-3 font-medium">Images</th>
              <th className="px-4 py-3 font-medium"> </th>
            </tr>
          </thead>
          <tbody>
            {data?.items.map((product) => (
              <tr key={product.mongoId} className="border-b border-neutral-100">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 overflow-hidden bg-neutral-100">
                      <Image
                        src={product.image}
                        alt={product.name}
                        width={48}
                        height={48}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <span className="font-medium">{product.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3">{product.category}</td>
                <td className="px-4 py-3">{formatPkr(product.price)}</td>
                <td className="px-4 py-3">{product.featured ? "Yes" : "No"}</td>
                <td className="px-4 py-3">{product.images.length}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/admin/products/${product.mongoId}`}
                      className="underline"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      className="text-clay underline"
                      onClick={() => setPendingDelete(product)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && data.items.length === 0 ? (
          <p className="px-4 py-8 text-sm text-neutral-600">No products found.</p>
        ) : null}
      </div>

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
        title="Delete product?"
        message={
          pendingDelete
            ? `"${pendingDelete.name}" will be removed from the store.`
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
