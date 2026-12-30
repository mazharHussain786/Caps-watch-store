"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ListPager } from "@/components/admin/ListPager";
import { SearchBar } from "@/components/admin/SearchBar";
import { formatPkr } from "@/lib/catalog";
import type { Order, PagedResult } from "@/lib/types";

export default function AdminOrdersPage() {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PagedResult<Order> | null>(null);

  useEffect(() => {
    const params = new URLSearchParams({
      q: search,
      page: String(page),
      limit: "8",
    });

    fetch(`/api/admin/orders?${params}`)
      .then((response) => response.json())
      .then((result: PagedResult<Order>) => setData(result))
      .catch(() => undefined);
  }, [page, search]);

  return (
    <div>
      <h2 className="text-2xl font-semibold">Orders</h2>
      <p className="mt-2 text-sm text-neutral-600">
        Search by order number, customer name, or phone.
      </p>

      <SearchBar
        value={query}
        onChange={setQuery}
        placeholder="Search orders"
        onSearch={() => {
          setPage(1);
          setSearch(query.trim());
        }}
      />

      {!data ? (
        <div className="mt-6 h-64 border border-neutral-200 bg-white" />
      ) : (
      <>
      <div className="mt-6 overflow-x-auto border border-neutral-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-500">
            <tr>
              <th className="px-4 py-3 font-medium">Order</th>
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Phone</th>
              <th className="px-4 py-3 font-medium">Total</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {data?.items.map((order) => (
              <tr key={order.id} className="border-b border-neutral-100">
                <td className="px-4 py-3">
                  <Link href={`/admin/orders/${order.id}`} className="font-medium underline">
                    {order.orderNumber}
                  </Link>
                </td>
                <td className="px-4 py-3">{order.customer.name}</td>
                <td className="px-4 py-3">{order.customer.phone}</td>
                <td className="px-4 py-3">{formatPkr(order.total)}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex bg-neutral-100 px-2 py-1 text-xs font-semibold capitalize">
                    {order.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && data.items.length === 0 ? (
          <p className="px-4 py-8 text-sm text-neutral-600">No orders found.</p>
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
    </div>
  );
}
