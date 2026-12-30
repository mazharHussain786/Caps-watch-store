"use client";

import Link from "next/link";
import { useStoreSettings } from "@/components/StoreSettingsProvider";

export function Footer() {
  const { name, address, codText } = useStoreSettings();

  return (
    <footer id="contact" className="border-t border-neutral-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="text-lg font-semibold">{name}</p>
          <p className="mt-3 max-w-md text-sm leading-7 text-neutral-600">
            Namaz topi and prayer caps for daily salah, Jummah, and gifting.
            Soft cotton, hard caps, summer mesh, and embroidered styles —
            delivered across Pakistan.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold">Shop</p>
          <ul className="mt-4 space-y-2 text-sm text-neutral-600">
            <li>
              <Link href="/#collection">All Caps</Link>
            </li>
            <li>
              <Link href="/categories/soft" prefetch>
                Soft Caps
              </Link>
            </li>
            <li>
              <Link href="/categories/hard" prefetch>
                Hard Caps
              </Link>
            </li>
            <li>
              <Link href="/#size-guide">Size Guide</Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">Help</p>
          <ul className="mt-4 space-y-2 text-sm text-neutral-600">
            <li>{codText}</li>
            <li>7-day exchange</li>
            <li>
              <Link href="/track">Track order</Link>
            </li>
            <li>WhatsApp support</li>
            <li>{address}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-neutral-200 px-4 py-4 text-center text-xs text-neutral-500">
        © 2026 {name}. All rights reserved.
      </div>
    </footer>
  );
}
