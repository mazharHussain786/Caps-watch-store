import "server-only";

import { cacheLife, cacheTag, io, revalidatePath, revalidateTag } from "next/cache";
import { getDb } from "@/lib/mongodb";
import type { Category, NavItem } from "@/lib/types";

const SETTINGS_ID = "store";
export const NAVBAR_TAG = "navbar";

type SettingsDoc = {
  _id: string;
  name?: string;
  navItems?: NavItem[];
  removedNavHrefs?: string[];
  updatedAt: Date;
};

async function settings() {
  const db = await getDb();
  return db.collection<SettingsDoc>("settings");
}

function defaultNavItems(categories: Category[]): NavItem[] {
  return [
    { href: "/", label: "Home", enabled: true },
    ...categories.map((category) => ({
      href: `/categories/${category.slug}`,
      label: category.name,
      enabled: true,
    })),
    { href: "/#contact", label: "Contact Us", enabled: true },
  ];
}

export function normalizeNavHref(value: string) {
  const href = value.trim();
  if (!href || href.length > 200 || /\s/.test(href)) return "";
  if (href.startsWith("/") && !href.startsWith("//")) return href;

  try {
    const url = new URL(href);
    if (url.protocol === "https:" || url.protocol === "http:") return url.toString();
  } catch {
    return "";
  }

  return "";
}

function categoryHref(slug: string) {
  return `/categories/${slug}`;
}

export function mergeNavItems(
  saved: NavItem[] | undefined,
  categories: Category[],
  removedHrefs: string[] = [],
): NavItem[] {
  const defaults = defaultNavItems(categories);
  if (!saved?.length) {
    const removed = new Set(removedHrefs);
    return defaults.filter((item) => !removed.has(item.href));
  }

  const defaultsByHref = new Map(defaults.map((item) => [item.href, item]));
  const liveCategoryHrefs = new Set(categories.map((category) => categoryHref(category.slug)));
  const removed = new Set(removedHrefs);
  const seen = new Set<string>();
  const merged: NavItem[] = [];

  for (const item of saved) {
    const href = normalizeNavHref(item.href);
    if (!href || seen.has(href)) continue;
    if (href.startsWith("/categories/") && !liveCategoryHrefs.has(href)) continue;

    const fallback = defaultsByHref.get(href);
    const label = (fallback?.label ?? item.label ?? "").trim().slice(0, 40);
    if (!label) continue;

    seen.add(href);
    merged.push({
      href,
      label,
      enabled: item.enabled !== false,
    });
  }

  for (const item of defaults) {
    if (!seen.has(item.href) && !removed.has(item.href)) {
      merged.push(item);
    }
  }

  return merged;
}

async function readCategories(): Promise<Category[]> {
  const db = await getDb();
  const docs = await db
    .collection<{ slug: string; name: string; copy: string; image: string }>(
      "categories",
    )
    .find()
    .sort({ name: 1 })
    .toArray();

  return docs.map((doc) => ({
    id: doc.slug,
    slug: doc.slug,
    name: doc.name,
    copy: doc.copy,
    image: doc.image,
  }));
}

async function readNavItems(): Promise<NavItem[]> {
  const [collection, categories] = await Promise.all([
    settings(),
    readCategories(),
  ]);
  const doc = await collection.findOne({ _id: SETTINGS_ID });
  return mergeNavItems(doc?.navItems, categories, doc?.removedNavHrefs);
}

export async function getNavItems(): Promise<NavItem[]> {
  "use cache";
  cacheLife("navbar");
  cacheTag(NAVBAR_TAG);
  cacheTag("categories");
  return readNavItems();
}

export async function getVisibleNavItems(): Promise<NavItem[]> {
  const items = await getNavItems();
  return items.filter((item) => item.enabled);
}

export async function getLiveNavItems(): Promise<NavItem[]> {
  await io();
  return readNavItems();
}

export async function getAvailableNavPages(): Promise<NavItem[]> {
  await io();
  return defaultNavItems(await readCategories());
}

export function refreshNavbar() {
  revalidateTag(NAVBAR_TAG, { expire: 0 });
  revalidatePath("/(store)", "layout");
}

export async function updateNavItems(items: NavItem[]) {
  await io();
  const collection = await settings();
  const [doc, categories] = await Promise.all([
    collection.findOne({ _id: SETTINGS_ID }),
    readCategories(),
  ]);
  const defaults = defaultNavItems(categories);
  const defaultsByHref = new Map(defaults.map((item) => [item.href, item]));
  const seen = new Set<string>();
  const nextItems: NavItem[] = [];

  for (const item of items) {
    const href = normalizeNavHref(String(item.href ?? ""));
    if (!href || seen.has(href)) continue;

    const fallback = defaultsByHref.get(href);
    const label = (fallback?.label ?? String(item.label ?? "")).trim().slice(0, 40);
    if (!label) continue;

    seen.add(href);
    nextItems.push({
      href,
      label,
      enabled: item.enabled !== false,
    });
  }

  if (nextItems.length === 0) {
    return { error: "Add at least one navbar option." };
  }
  if (!nextItems.some((item) => item.enabled)) {
    return { error: "Keep at least one navbar option enabled." };
  }

  const removed = new Set(doc?.removedNavHrefs ?? []);
  const previousHrefs = new Set((doc?.navItems ?? []).map((item) => item.href));
  const hadSavedItems = previousHrefs.size > 0;

  for (const item of defaults) {
    const kept = seen.has(item.href);
    if (kept) {
      removed.delete(item.href);
      continue;
    }

    if (!hadSavedItems || previousHrefs.has(item.href)) {
      removed.add(item.href);
      continue;
    }

    if (!removed.has(item.href)) {
      nextItems.push(item);
      seen.add(item.href);
    }
  }

  const liveCategoryHrefs = new Set(
    categories.map((category) => categoryHref(category.slug)),
  );
  for (const href of [...removed]) {
    if (href.startsWith("/categories/") && !liveCategoryHrefs.has(href)) {
      removed.delete(href);
    }
  }

  await collection.updateOne(
    { _id: SETTINGS_ID },
    {
      $set: {
        navItems: nextItems,
        removedNavHrefs: [...removed],
        updatedAt: new Date(),
      },
    },
    { upsert: true },
  );

  refreshNavbar();
  return { navItems: nextItems };
}
