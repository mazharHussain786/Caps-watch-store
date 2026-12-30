"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { formatPkr } from "@/lib/catalog";
import type { Order } from "@/lib/types";

type TrackValues = {
  query: string;
};

export function TrackOrderForm() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, isValid },
  } = useForm<TrackValues>({
    mode: "onChange",
    defaultValues: { query: "" },
  });

  async function onSubmit(values: TrackValues) {
    setError("");

    const response = await fetch(
      `/api/orders/track?q=${encodeURIComponent(values.query.trim())}`,
    );
    const data = (await response.json()) as { error?: string; orders?: Order[] };

    if (!response.ok) {
      setOrders(null);
      setError(data.error ?? "Could not track order.");
      return;
    }

    setOrders(data.orders ?? []);
  }

  return (
    <div className="mt-8">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3 sm:flex-row">
        <input
          placeholder="Order ID or phone number"
          {...register("query", { required: true })}
          className="h-12 flex-1 border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-ink"
        />
        <button
          type="submit"
          disabled={isSubmitting || !isValid}
          className="h-11 bg-ink px-5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {isSubmitting ? "Searching..." : "Track"}
        </button>
      </form>

      {error ? <p className="mt-4 text-sm text-clay">{error}</p> : null}

      {orders && orders.length === 0 ? (
        <p className="mt-6 text-sm text-neutral-600">No orders found.</p>
      ) : null}

      <div className="mt-6 space-y-4">
        {orders?.map((order) => (
          <article key={order.id} className="border border-neutral-200 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">{order.orderNumber}</h2>
              <span className="bg-neutral-100 px-3 py-1 text-sm font-semibold capitalize">
                {order.status}
              </span>
            </div>
            <p className="mt-2 text-sm text-neutral-600">
              {order.customer.name}
              {order.customer.city ? ` · ${order.customer.city}` : ""}
            </p>
            <ul className="mt-4 space-y-2 text-sm text-neutral-600">
              {order.items.map((item) => (
                <li key={`${item.productId}-${item.color}-${item.size}`}>
                  {item.name} · Size {item.size} · Qty {item.quantity}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm font-semibold text-ink">
              Total {formatPkr(order.total)} · {order.paymentLabel}
              {order.deliveryCharges > 0
                ? ` · Delivery ${formatPkr(order.deliveryCharges)}`
                : ""}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
