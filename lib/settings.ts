import "server-only";

import { cacheLife, cacheTag, io, revalidatePath, revalidateTag } from "next/cache";
import { getDb } from "@/lib/mongodb";
import type { StoreSettings } from "@/lib/types";

const DEFAULT_NAME = "Rida";
const DEFAULT_ADDRESS = "Karachi · Lahore · Islamabad";
const DEFAULT_COD_TEXT = "Cash on delivery";
const DEFAULT_DELIVERY_CHARGES = 0;
const SETTINGS_ID = "store";
const SETTINGS_TAG = "settings";

type SettingsDoc = {
  _id: string;
  name: string;
  address?: string;
  codText?: string;
  deliveryCharges?: number;
  updatedAt: Date;
};

async function settings() {
  const db = await getDb();
  return db.collection<SettingsDoc>("settings");
}

function normalizeSettings(doc: SettingsDoc | null): StoreSettings {
  const deliveryCharges = Number(doc?.deliveryCharges);
  return {
    name: doc?.name?.trim() || DEFAULT_NAME,
    address: doc?.address?.trim() || DEFAULT_ADDRESS,
    codText: doc?.codText?.trim() || DEFAULT_COD_TEXT,
    deliveryCharges:
      Number.isFinite(deliveryCharges) && deliveryCharges >= 0
        ? Math.round(deliveryCharges)
        : DEFAULT_DELIVERY_CHARGES,
  };
}

async function readStoreSettings(): Promise<StoreSettings> {
  const collection = await settings();
  const doc = await collection.findOne({ _id: SETTINGS_ID });
  return normalizeSettings(doc);
}

export async function getStoreSettings(): Promise<StoreSettings> {
  "use cache";
  cacheLife("minutes");
  cacheTag(SETTINGS_TAG);
  return readStoreSettings();
}

export async function getLiveStoreSettings(): Promise<StoreSettings> {
  await io();
  return readStoreSettings();
}

export async function updateStoreSettings(input: {
  name?: string;
  address?: string;
  codText?: string;
  deliveryCharges?: number;
}) {
  await io();
  const current = await readStoreSettings();
  const next: StoreSettings = { ...current };

  if (typeof input.name === "string") {
    const name = input.name.trim();
    if (!name) return { error: "Store name is required." };
    if (name.length > 40) return { error: "Store name must be 40 characters or less." };
    next.name = name;
  }

  if (typeof input.address === "string") {
    const address = input.address.trim();
    if (!address) return { error: "Address is required." };
    if (address.length > 80) {
      return { error: "Address must be 80 characters or less." };
    }
    next.address = address;
  }

  if (typeof input.codText === "string") {
    const codText = input.codText.trim();
    if (!codText) return { error: "Cash on delivery text is required." };
    if (codText.length > 120) {
      return { error: "Cash on delivery text must be 120 characters or less." };
    }
    next.codText = codText;
  }

  if (typeof input.deliveryCharges === "number") {
    if (!Number.isFinite(input.deliveryCharges) || input.deliveryCharges < 0) {
      return { error: "Delivery charges must be 0 or more." };
    }
    if (input.deliveryCharges > 100000) {
      return { error: "Delivery charges must be 100,000 or less." };
    }
    next.deliveryCharges = Math.round(input.deliveryCharges);
  }

  const collection = await settings();
  await collection.updateOne(
    { _id: SETTINGS_ID },
    { $set: { ...next, updatedAt: new Date() } },
    { upsert: true },
  );

  revalidateTag(SETTINGS_TAG, { expire: 0 });
  revalidatePath("/", "layout");
  return { settings: next };
}

export async function updateStoreName(name: string) {
  return updateStoreSettings({ name });
}
