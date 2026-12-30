import "server-only";

import { ObjectId, type WithId } from "mongodb";
import { auth } from "@/auth";
import { MAX_CART_QUANTITY, type CartItem } from "@/lib/cart";
import { sizeChart } from "@/lib/catalog";
import { getDb } from "@/lib/mongodb";
import { getLiveStoreSettings } from "@/lib/settings";
import { ensureSeed, getProductBySlug } from "@/lib/store";
import type { Order, OrderItem, OrderStatus, PagedResult } from "@/lib/types";

const STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

type OrderDoc = {
  orderNumber: string;
  userId?: string;
  customer: {
    name: string;
    phone: string;
    city?: string;
    address: string;
  };
  items: OrderItem[];
  subtotal: number;
  deliveryCharges?: number;
  total?: number;
  paymentMethod: "cod";
  paymentLabel?: string;
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
};

async function orders() {
  const db = await getDb();
  return db.collection<OrderDoc>("orders");
}

export async function ensureOrders() {
  const collection = await orders();
  await collection.createIndex({ orderNumber: 1 }, { unique: true });
  await collection.createIndex({ createdAt: -1 });
}

function toOrder(doc: WithId<OrderDoc>): Order {
  return {
    id: doc._id.toString(),
    orderNumber: doc.orderNumber,
    userId: doc.userId,
    customer: {
      name: doc.customer.name,
      phone: doc.customer.phone,
      city: doc.customer.city ?? "",
      address: doc.customer.address,
    },
    items: doc.items,
    subtotal: doc.subtotal,
    deliveryCharges: doc.deliveryCharges ?? 0,
    total: doc.total ?? doc.subtotal + (doc.deliveryCharges ?? 0),
    paymentMethod: doc.paymentMethod,
    paymentLabel: doc.paymentLabel?.trim() || "Cash on delivery",
    status: doc.status,
    createdAt: doc.createdAt.toISOString(),
  };
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function normalizePhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("92") && digits.length === 12) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

export function isValidPhone(phone: string) {
  return /^03\d{9}$/.test(phone);
}

export function isOrderStatus(value: string): value is OrderStatus {
  return STATUSES.includes(value as OrderStatus);
}

function orderNumber() {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `RIDA-${stamp}${rand}`;
}

export async function createOrder(input: {
  name: string;
  phone: string;
  city: string;
  address: string;
  items: CartItem[];
}) {
  await ensureSeed();
  await ensureOrders();

  const name = input.name.trim();
  const city = input.city.trim();
  const address = input.address.trim();
  const phone = normalizePhone(input.phone);

  if (!name) return { error: "Name is required." };
  if (!city) return { error: "City is required." };
  if (!address) return { error: "Shipping address is required." };
  if (!isValidPhone(phone)) {
    return { error: "Enter a valid phone number like 03XXXXXXXXX." };
  }
  if (!Array.isArray(input.items) || input.items.length === 0) {
    return { error: "Your cart is empty." };
  }

  const items: OrderItem[] = [];

  for (const line of input.items) {
    const product = await getProductBySlug(line.productId);
    if (!product) return { error: "A product in your cart is no longer available." };
    if (!product.colors.includes(line.color)) {
      return { error: `Choose a valid color for ${product.name}.` };
    }
    if (!sizeChart.some((entry) => entry.size === String(line.size))) {
      return { error: `Choose a valid size for ${product.name}.` };
    }

    const quantity = Math.min(
      MAX_CART_QUANTITY,
      Math.max(1, Math.round(Number(line.quantity) || 0)),
    );

    items.push({
      productId: product.id,
      name: product.name,
      image: product.image,
      color: line.color,
      size: String(line.size),
      quantity,
      price: product.price,
    });
  }

  const session = await auth();
  const settings = await getLiveStoreSettings();
  const now = new Date();
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryCharges = settings.deliveryCharges;
  const doc: OrderDoc = {
    orderNumber: orderNumber(),
    userId: session?.user?.id,
    customer: { name, phone, city, address },
    items,
    subtotal,
    deliveryCharges,
    total: subtotal + deliveryCharges,
    paymentMethod: "cod",
    paymentLabel: settings.codText,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };

  const collection = await orders();
  const result = await collection.insertOne(doc);
  return { order: toOrder({ ...doc, _id: result.insertedId }) };
}

export async function listAdminOrders(query: {
  q?: string;
  page?: number;
  pageSize?: number;
}): Promise<PagedResult<Order>> {
  await ensureOrders();
  const collection = await orders();
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(24, Math.max(1, query.pageSize ?? 8));
  const q = query.q?.trim() ?? "";
  const filter = q
    ? {
        $or: [
          { orderNumber: { $regex: escapeRegex(q), $options: "i" } },
          { "customer.name": { $regex: escapeRegex(q), $options: "i" } },
          { "customer.phone": { $regex: escapeRegex(q), $options: "i" } },
          { "customer.city": { $regex: escapeRegex(q), $options: "i" } },
        ],
      }
    : {};

  const [docs, total] = await Promise.all([
    collection
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .toArray(),
    collection.countDocuments(filter),
  ]);

  return {
    items: docs.map(toOrder),
    total,
    page,
    pageSize,
    pages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getAdminOrder(id: string) {
  await ensureOrders();
  if (!ObjectId.isValid(id)) return null;
  const collection = await orders();
  const doc = await collection.findOne({ _id: new ObjectId(id) });
  return doc ? toOrder(doc) : null;
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  await ensureOrders();
  if (!ObjectId.isValid(id)) return { error: "Order not found." };

  const collection = await orders();
  const result = await collection.findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: { status, updatedAt: new Date() } },
    { returnDocument: "after" },
  );

  if (!result) return { error: "Order not found." };
  return { order: toOrder(result) };
}

export async function countOrders() {
  await ensureOrders();
  const collection = await orders();
  return collection.countDocuments();
}

export async function trackOrders(query: string) {
  await ensureOrders();
  const value = query.trim();
  if (!value) return [];

  const collection = await orders();
  const phone = normalizePhone(value);
  const filter = isValidPhone(phone)
    ? { "customer.phone": phone }
    : { orderNumber: value.toUpperCase() };

  const docs = await collection.find(filter).sort({ createdAt: -1 }).limit(20).toArray();
  return docs.map(toOrder);
}
