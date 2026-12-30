import type { Metadata } from "next";
import { CartView } from "@/components/CartView";

export const metadata: Metadata = {
  title: "Cart",
  description: "Review the prayer caps in your cart.",
};

export default function CartPage() {
  return (
    <main className="bg-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <CartView />
      </div>
    </main>
  );
}
