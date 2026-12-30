"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { formatPkr } from "@/lib/catalog";
import type { Order, OrderStatus } from "@/lib/types";

const STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

export default function AdminOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [status, setStatus] = useState<OrderStatus>("pending");
  const [missing, setMissing] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    fetch(`/api/admin/orders/${params.id}`)
      .then((response) => response.json())
      .then((data: { order?: Order }) => {
        if (!data.order) {
          setMissing(true);
          return;
        }
        setOrder(data.order);
        setStatus(data.order.status);
      })
      .catch(() => setMissing(true));
  }, [params.id]);

  async function updateStatus() {
    if (!order) return;
    setPending(true);
    setError("");
    setSaved(false);

    const response = await fetch(`/api/admin/orders/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = (await response.json()) as { error?: string; order?: Order };

    setPending(false);
    if (!response.ok || !data.order) {
      setError(data.error ?? "Could not update status.");
      return;
    }

    setOrder(data.order);
    setStatus(data.order.status);
    setSaved(true);
  }

  if (missing) {
    return <p className="text-sm text-neutral-600">Order not found.</p>;
  }

  if (!order) {
    return <div className="h-40 bg-white" />;
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-2xl font-semibold">{order.orderNumber}</h2>
        <span className="bg-neutral-100 px-3 py-1 text-sm font-semibold capitalize">
          {order.status}
        </span>
      </div>
      <p className="mt-2 text-sm text-neutral-600">
        {order.customer.name} · {order.customer.phone}
        {order.customer.city ? ` · ${order.customer.city}` : ""}
      </p>
      <p className="mt-1 text-sm text-neutral-600">{order.customer.address}</p>

      <div className="mt-6 max-w-xs space-y-3">
        <label className="block">
          <span className="text-sm font-semibold">Status</span>
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as OrderStatus);
              setSaved(false);
            }}
            className="mt-2 h-11 w-full border border-neutral-300 bg-white px-3 text-sm outline-none focus:border-ink"
          >
            {STATUSES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={updateStatus}
          disabled={pending || status === order.status}
          className="h-11 bg-ink px-5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {pending ? "Updating..." : "Change order status"}
        </button>
      </div>
      {error ? <p className="mt-2 text-sm text-clay">{error}</p> : null}
      {saved ? (
        <p className="mt-2 text-sm text-neutral-600">Order status updated.</p>
      ) : null}

      <div className="mt-6 overflow-x-auto border border-neutral-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-500">
            <tr>
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">Size</th>
              <th className="px-4 py-3 font-medium">Qty</th>
              <th className="px-4 py-3 font-medium">Price</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={`${item.productId}-${item.color}-${item.size}`} className="border-b border-neutral-100">
                <td className="px-4 py-3">{item.name}</td>
                <td className="px-4 py-3">{item.size}</td>
                <td className="px-4 py-3">{item.quantity}</td>
                <td className="px-4 py-3">{formatPkr(item.price * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-sm font-semibold">
        Subtotal {formatPkr(order.subtotal)} · Delivery{" "}
        {order.deliveryCharges === 0 ? "Free" : formatPkr(order.deliveryCharges)} ·
        Total {formatPkr(order.total)} · {order.paymentLabel}
      </p>
    </div>
  );
}
