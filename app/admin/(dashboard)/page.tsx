"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function AdminHomePage() {
  const [stats, setStats] = useState({
    productCount: 0,
    categoryCount: 0,
    orderCount: 0,
  });

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((response) => response.json())
      .then(
        (data: {
          productCount: number;
          categoryCount: number;
          orderCount: number;
        }) => {
          setStats(data);
        },
      )
      .catch(() => undefined);
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-semibold">Dashboard</h2>
      <p className="mt-2 text-sm text-neutral-600">
        Add products with multiple photos, and categories with thumbnails.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="border border-neutral-200 bg-white p-5">
          <p className="text-sm text-neutral-500">Products</p>
          <p className="mt-2 text-3xl font-semibold">{stats.productCount}</p>
          <Link
            href="/admin/products/new"
            className="mt-4 inline-flex bg-ink px-4 py-2 text-sm font-semibold text-white"
          >
            Add product
          </Link>
        </div>
        <div className="border border-neutral-200 bg-white p-5">
          <p className="text-sm text-neutral-500">Categories</p>
          <p className="mt-2 text-3xl font-semibold">{stats.categoryCount}</p>
          <Link
            href="/admin/categories/new"
            className="mt-4 inline-flex bg-ink px-4 py-2 text-sm font-semibold text-white"
          >
            Add category
          </Link>
        </div>
        <div className="border border-neutral-200 bg-white p-5">
          <p className="text-sm text-neutral-500">Orders</p>
          <p className="mt-2 text-3xl font-semibold">{stats.orderCount}</p>
          <Link
            href="/admin/orders"
            className="mt-4 inline-flex bg-ink px-4 py-2 text-sm font-semibold text-white"
          >
            View orders
          </Link>
        </div>
      </div>
    </div>
  );
}
