"use client";

import { useStoreSettings } from "@/components/StoreSettingsProvider";

export function StoreNameLabel({ className }: { className?: string }) {
  const { name } = useStoreSettings();
  return <p className={className}>{name}</p>;
}
