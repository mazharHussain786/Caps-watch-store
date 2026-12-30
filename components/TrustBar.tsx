"use client";

import { useStoreSettings } from "@/components/StoreSettingsProvider";

export function TrustBar() {
  const { codText } = useStoreSettings();
  const trust = [
    { title: "Nationwide delivery", copy: "2–5 days to your door" },
    { title: codText, copy: "Pay when the parcel arrives" },
    { title: "Easy exchange", copy: "7-day hassle-free swap" },
    { title: "WhatsApp support", copy: "Size help before you order" },
  ];

  return (
    <section className="hidden border-b border-neutral-200 md:block">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        {trust.map((item) => (
          <div key={item.title}>
            <p className="text-sm font-semibold text-ink">{item.title}</p>
            <p className="mt-1 text-sm text-neutral-600">{item.copy}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
