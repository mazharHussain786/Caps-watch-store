import type { Product } from "@/lib/types";

export type CartItem = {
  productId: string;
  color: string;
  size: string;
  quantity: number;
};

export type CartLine = {
  item: CartItem;
  product: Product;
};

export const CART_STORAGE_KEY = "rida-cart";
export const CART_EVENT = "rida-cart-change";
export const MAX_CART_QUANTITY = 10;

export function cartLineKey(item: Pick<CartItem, "productId" | "color" | "size">) {
  return `${item.productId}::${item.color}::${item.size}`;
}

export function parseCart(raw: string | null): CartItem[] {
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];

    return parsed.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const line = item as Partial<CartItem>;
      if (
        typeof line.productId !== "string" ||
        typeof line.color !== "string" ||
        typeof line.size !== "string" ||
        typeof line.quantity !== "number"
      ) {
        return [];
      }

      const quantity = Math.min(
        MAX_CART_QUANTITY,
        Math.max(1, Math.round(line.quantity)),
      );

      return [
        {
          productId: line.productId,
          color: line.color,
          size: line.size,
          quantity,
        },
      ];
    });
  } catch {
    return [];
  }
}

export function cartCount(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function resolveCartLines(
  items: CartItem[],
  products: Product[],
): CartLine[] {
  return items.flatMap((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    if (!product) return [];
    return [{ item, product }];
  });
}

export function cartSubtotal(lines: CartLine[]) {
  return lines.reduce(
    (sum, line) => sum + line.product.price * line.item.quantity,
    0,
  );
}
