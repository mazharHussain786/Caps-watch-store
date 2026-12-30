"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useStoreSettings } from "@/components/StoreSettingsProvider";
import type { NavItem, StoreSettings } from "@/lib/types";

type SettingsValues = {
  name: string;
  address: string;
  codText: string;
  deliveryCharges: string;
};

export default function AdminSettingsPage() {
  const { setSettings } = useStoreSettings();
  const [navItems, setNavItems] = useState<NavItem[]>([]);
  const [availableNavPages, setAvailableNavPages] = useState<NavItem[]>([]);
  const [pageHref, setPageHref] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const [navPending, setNavPending] = useState(false);
  const [pendingRemove, setPendingRemove] = useState<NavItem | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting, isValid },
  } = useForm<SettingsValues>({
    mode: "onChange",
    defaultValues: {
      name: "",
      address: "",
      codText: "",
      deliveryCharges: "0",
    },
  });

  const { handleSubmit: handleNavSubmit } = useForm({
    defaultValues: {},
  });

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((response) => response.json())
      .then(
        (
          data: StoreSettings & {
            navItems?: NavItem[];
            availableNavPages?: NavItem[];
          },
        ) => {
          reset({
            name: data.name ?? "",
            address: data.address ?? "",
            codText: data.codText ?? "",
            deliveryCharges: String(data.deliveryCharges ?? 0),
          });
          setNavItems(data.navItems ?? []);
          setAvailableNavPages(data.availableNavPages ?? []);
        },
      )
      .catch(() => setNavItems([]));
  }, [reset]);

  async function onSubmit(values: SettingsValues) {
    setError("");
    setSaved("");

    const response = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: values.name,
        address: values.address,
        codText: values.codText,
        deliveryCharges: Number(values.deliveryCharges),
      }),
    });
    const data = (await response.json()) as StoreSettings & { error?: string };

    if (!response.ok || !data.name) {
      setError(data.error ?? "Could not save store settings.");
      return;
    }

    reset({
      name: data.name,
      address: data.address,
      codText: data.codText,
      deliveryCharges: String(data.deliveryCharges),
    });
    setSettings(data);
    setSaved("Store settings updated.");
  }

  async function saveNav() {
    setNavPending(true);
    setError("");
    setSaved("");

    const response = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ navItems }),
    });
    const data = (await response.json()) as {
      error?: string;
      navItems?: NavItem[];
      availableNavPages?: NavItem[];
    };

    setNavPending(false);
    if (!response.ok || !data.navItems) {
      setError(data.error ?? "Could not save the store menu.");
      return;
    }

    setNavItems(data.navItems);
    if (data.availableNavPages) setAvailableNavPages(data.availableNavPages);
    setSaved("Store menu updated.");
  }

  function moveItem(index: number, direction: -1 | 1) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= navItems.length) return;
    setNavItems((current) => {
      const next = [...current];
      const [item] = next.splice(index, 1);
      next.splice(nextIndex, 0, item);
      return next;
    });
    setSaved("");
  }

  function addPageLink() {
    const page = availableNavPages.find((item) => item.href === pageHref);
    if (!page) {
      setError("Choose a store page to add.");
      return;
    }
    if (navItems.some((item) => item.href === page.href)) {
      setError("That page is already in the menu.");
      return;
    }

    setNavItems((current) => [...current, { ...page, enabled: true }]);
    setPageHref("");
    setError("");
    setSaved("");
  }

  function removeNavItem(href: string) {
    setNavItems((current) => current.filter((item) => item.href !== href));
    setSaved("");
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold">Settings</h2>
      <p className="mt-2 text-sm text-neutral-600">
        Change the store details, checkout text, delivery charges, and navbar
        links.
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 max-w-md space-y-4 border border-neutral-200 bg-white p-5"
      >
        <label className="block">
          <span className="text-sm font-semibold">Store name</span>
          <input
            maxLength={40}
            {...register("name", {
              required: true,
              onChange: () => setSaved(""),
            })}
            className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-ink"
          />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Address</span>
          <input
            maxLength={80}
            {...register("address", {
              required: true,
              onChange: () => setSaved(""),
            })}
            className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-ink"
          />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Cash on delivery text</span>
          <input
            maxLength={120}
            {...register("codText", {
              required: true,
              onChange: () => setSaved(""),
            })}
            className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-ink"
          />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Delivery charges (Rs.)</span>
          <input
            type="number"
            min={0}
            max={100000}
            step={1}
            {...register("deliveryCharges", {
              required: true,
              onChange: () => setSaved(""),
            })}
            className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-ink"
          />
        </label>
        <button
          type="submit"
          disabled={isSubmitting || !isValid}
          className="h-11 bg-ink px-5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : "Save settings"}
        </button>
      </form>

      <form
        onSubmit={handleNavSubmit(saveNav)}
        className="mt-6 max-w-xl space-y-4 border border-neutral-200 bg-white p-5"
      >
        <div>
          <p className="text-sm font-semibold">Store menu</p>
          <p className="mt-1 text-xs leading-5 text-neutral-500">
            These names appear in the store menu. Turn Show off to hide a link.
            Use Remove to take it out. New categories appear here automatically.
            Login, cart, and Track order stay as separate buttons. Press Save
            menu when you are done.
          </p>
        </div>
        <div className="space-y-2">
          {navItems.map((item, index) => (
            <div
              key={item.href}
              className="flex flex-wrap items-center gap-3 border border-neutral-200 px-3 py-2"
            >
              <label className="flex min-w-0 flex-1 items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={item.enabled}
                  onChange={(event) => {
                    const enabled = event.target.checked;
                    setNavItems((current) =>
                      current.map((entry) =>
                        entry.href === item.href ? { ...entry, enabled } : entry,
                      ),
                    );
                    setSaved("");
                  }}
                />
                <span className="truncate">{item.label}</span>
                <span className="text-xs text-neutral-500">
                  {item.enabled ? "Show" : "Hidden"}
                </span>
              </label>
              <button
                type="button"
                className="text-xs underline disabled:opacity-40"
                disabled={index === 0}
                onClick={() => moveItem(index, -1)}
              >
                Move up
              </button>
              <button
                type="button"
                className="text-xs underline disabled:opacity-40"
                disabled={index === navItems.length - 1}
                onClick={() => moveItem(index, 1)}
              >
                Move down
              </button>
              <button
                type="button"
                className="text-xs underline text-clay"
                onClick={() => setPendingRemove(item)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <p className="text-sm font-semibold">Add a store page</p>
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <select
              value={pageHref}
              onChange={(event) => setPageHref(event.target.value)}
              className="h-11 border border-neutral-300 px-3 text-sm outline-none focus:border-ink"
            >
              <option value="">Choose a page</option>
              {availableNavPages
                .filter((page) => !navItems.some((item) => item.href === page.href))
                .map((page) => (
                  <option key={page.href} value={page.href}>
                    {page.label}
                  </option>
                ))}
            </select>
            <button
              type="button"
              onClick={addPageLink}
              className="h-11 border border-neutral-300 px-4 text-sm font-semibold"
            >
              Add page
            </button>
          </div>
        </div>
        <button
          type="submit"
          disabled={navPending}
          className="h-11 bg-ink px-5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {navPending ? "Saving..." : "Save menu"}
        </button>
      </form>

      {error ? <p className="mt-4 text-sm text-clay">{error}</p> : null}
      {saved ? <p className="mt-4 text-sm text-neutral-600">{saved}</p> : null}

      <ConfirmDialog
        open={Boolean(pendingRemove)}
        title="Remove menu link?"
        message={
          pendingRemove
            ? `"${pendingRemove.label}" will be taken out of the store menu. Press Save menu after this to apply the change.`
            : ""
        }
        confirmLabel="Remove"
        onCancel={() => setPendingRemove(null)}
        onConfirm={() => {
          if (!pendingRemove) return;
          removeNavItem(pendingRemove.href);
          setPendingRemove(null);
        }}
      />
    </div>
  );
}
