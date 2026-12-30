import type { Metadata } from "next";
import { CheckoutForm } from "@/components/CheckoutForm";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Enter your name, city, shipping address, and phone number to place an order.",
};

export default function CheckoutPage() {
  return (
    <main className="bg-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <CheckoutForm />
      </div>
    </main>
  );
}
