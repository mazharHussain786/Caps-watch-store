import type { Metadata } from "next";
import { TrackOrderForm } from "@/components/TrackOrderForm";

export const metadata: Metadata = {
  title: "Track order",
  description: "Track your order with an order ID or phone number. Login is not required.",
};

export default function TrackOrderPage() {
  return (
    <main className="bg-white">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-semibold text-ink">Track order</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Enter your order ID or phone number. You do not need to log in.
        </p>
        <TrackOrderForm />
      </div>
    </main>
  );
}
