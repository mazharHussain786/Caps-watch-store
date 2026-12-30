"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { useCart } from "@/components/CartProvider";
import { useStoreSettings } from "@/components/StoreSettingsProvider";
import type { NavItem } from "@/lib/types";

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7">
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5.5 19c1.2-3.2 3.4-4.8 6.5-4.8s5.3 1.6 6.5 4.8" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M6.5 8.5h11l-.8 10.2H7.3L6.5 8.5Z" />
      <path d="M9 8.5V7.2A3 3 0 0 1 12 4.2 3 3 0 0 1 15 7.2v1.3" />
    </svg>
  );
}

export function Navbar({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const { count } = useCart();
  const { data: session } = useSession();
  const { name } = useStoreSettings();
  const isAdmin = session?.user?.role === "admin";
  const isLoggedIn = Boolean(session?.user);
  const accountHref = isAdmin ? "/admin" : "/login";

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <div className="sticky top-0 z-40 border-b border-neutral-200 bg-white">
        <div className="relative mx-auto flex h-[72px] max-w-6xl items-center gap-4 px-4 sm:px-6">
          <button
            type="button"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center lg:hidden"
            aria-expanded={open}
            aria-label="Open menu"
            onClick={() => setOpen(true)}
          >
            <span className="flex flex-col gap-1.5">
              <span className="block h-0.5 w-5 bg-ink" />
              <span className="block h-0.5 w-5 bg-ink" />
              <span className="block h-0.5 w-5 bg-ink" />
            </span>
          </button>

          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 max-lg:absolute max-lg:left-1/2 max-lg:top-1/2 max-lg:-translate-x-1/2 max-lg:-translate-y-1/2"
          >
            <Image
              src="/images/rida-logo.jpg"
              alt={name}
              width={48}
              height={48}
              className="h-11 w-11 object-contain"
              priority
            />
            <span className="text-lg font-semibold tracking-[0.14em] text-ink">
              {name.toUpperCase()}
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden min-w-0 flex-1 items-center justify-center gap-5 text-[12px] font-medium uppercase tracking-[0.08em] text-neutral-800 lg:flex"
          >
            {items.map((item) =>
              item.href.startsWith("http") ? (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 whitespace-nowrap transition hover:text-black"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={item.href.startsWith("/categories/") ? true : undefined}
                  className="shrink-0 whitespace-nowrap transition hover:text-black"
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          <div className="ml-auto flex items-center gap-3 text-ink">
            <Link href="/track" className="hidden text-sm font-medium sm:inline-flex">
              Track order
            </Link>
            <Link href={accountHref} aria-label="Account" className="hidden sm:inline-flex">
              <UserIcon />
            </Link>
            <Link href="/cart" aria-label="Cart" className="relative inline-flex">
              <BagIcon />
              {count > 0 ? (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-semibold text-white">
                  {count}
                </span>
              ) : null}
            </Link>
          </div>
        </div>
      </div>

      <div
        className={`fixed inset-0 z-50 lg:hidden ${
          open ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <button
          type="button"
          aria-label="Close menu"
          className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${
            open ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setOpen(false)}
        />
        <aside
          aria-hidden={!open}
          className={`absolute left-0 top-0 flex h-full w-[82%] max-w-xs flex-col bg-white shadow-xl transition-transform duration-300 ease-out ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-4">
            <p className="text-base font-semibold">Menu</p>
            <button
              type="button"
              className="text-sm text-neutral-600"
              onClick={() => setOpen(false)}
            >
              Close
            </button>
          </div>
          <nav className="flex flex-1 flex-col overflow-y-auto px-2 py-2">
            {items.map((item) =>
              item.href.startsWith("http") ? (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-3 text-[15px] font-medium text-ink hover:bg-neutral-50"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={item.href.startsWith("/categories/") ? true : undefined}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-3 text-[15px] font-medium text-ink hover:bg-neutral-50"
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>
          <div className="mt-auto space-y-3 border-t border-neutral-200 p-4">
            {isLoggedIn ? (
              <>
                {isAdmin ? (
                  <Link
                    href="/admin"
                    onClick={() => setOpen(false)}
                    className="flex h-11 w-full items-center justify-center bg-ink text-sm font-semibold text-white"
                  >
                    Admin
                  </Link>
                ) : (
                  <p className="text-sm text-neutral-600">
                    Signed in as {session?.user?.email}
                  </p>
                )}
                <button
                  type="button"
                  className="flex h-11 w-full items-center justify-center border border-neutral-300 text-sm font-semibold text-ink"
                  onClick={async () => {
                    setOpen(false);
                    await signOut({ callbackUrl: "/" });
                  }}
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="flex h-11 w-full items-center justify-center bg-ink text-sm font-semibold text-white"
                >
                  Login
                </Link>
              </>
            )}
            <Link
              href="/track"
              onClick={() => setOpen(false)}
              className="flex h-11 w-full items-center justify-center border border-neutral-300 text-sm font-semibold text-ink"
            >
              Track order
            </Link>
            {!isLoggedIn ? (
              <p className="text-center text-sm text-neutral-600">
                New here?{" "}
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="underline"
                >
                  Create account
                </Link>
              </p>
            ) : null}
          </div>
        </aside>
      </div>
    </>
  );
}
