"use client";

import { useStoreSettings } from "@/components/StoreSettingsProvider";
import { formatPkr } from "@/lib/catalog";

export function AnnouncementBar() {
  const { codText, deliveryCharges } = useStoreSettings();

  return (
    <div className="bg-ink px-4 py-2 text-center text-[11px] font-medium uppercase tracking-[0.16em] text-white">
      {codText} across Pakistan ·{" "}
      {deliveryCharges === 0
        ? "Free delivery"
        : `Delivery ${formatPkr(deliveryCharges)}`}{" "}
      · 7-day exchange
    </div>
  );
}
