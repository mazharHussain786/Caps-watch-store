import type { Product, ProductBadge } from "@/lib/types";

export type CartOrderItem = {
  productId: string;
  color: string;
  size: string;
  quantity: number;
};

export type CartItem = CartOrderItem & {
  product: Product;
};

export type CartLine = {
  item: CartItem;
  product: Product;
};

export const CART_STORAGE_KEY = "rida-cart";
export const CART_EVENT = "rida-cart-change";
export const MAX_CART_QUANTITY = 10;

const BADGES = new Set<ProductBadge>(["Sale", "New", "Best Seller"]);

export function cartLineKey(item: Pick<CartItem, "productId" | "color" | "size">) {
  return `${item.productId}::${item.color}::${item.size}`;
}

function parseProduct(value: unknown, productId: string): Product | null {
  if (!value || typeof value !== "object") return null;
  const product = value as Partial<Product>;
  if (
    typeof product.name !== "string" ||
    typeof product.price !== "number" ||
    typeof product.image !== "string"
  ) {
    return null;
  }

  const images = Array.isArray(product.images)
    ? product.images.filter((image): image is string => typeof image === "string")
    : [];
  const colors = Array.isArray(product.colors)
    ? product.colors.filter((color): color is string => typeof color === "string")
    : [];

  return {
    id: typeof product.id === "string" ? product.id : productId,
    name: product.name,
    category: typeof product.category === "string" ? product.category : "",
    categorySlug:
      typeof product.categorySlug === "string" ? product.categorySlug : "",
    price: product.price,
    compareAt:
      typeof product.compareAt === "number" ? product.compareAt : product.price,
    badge: BADGES.has(product.badge as ProductBadge)
      ? (product.badge as ProductBadge)
      : undefined,
    colors,
    image: product.image,
    images: images.length > 0 ? images : [product.image],
    description: typeof product.description === "string" ? product.description : "",
    colorfulBg: Boolean(product.colorfulBg),
    featured: Boolean(product.featured),
  };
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

      const product = parseProduct(line.product, line.productId);
      if (!product) return [];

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
          product,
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

export function resolveCartLines(items: CartItem[]): CartLine[] {
  return items.map((item) => ({ item, product: item.product }));
}

export function cartSubtotal(lines: CartLine[]) {
  return lines.reduce(
    (sum, line) => sum + line.product.price * line.item.quantity,
    0,
  );
}

export function cartOrderItems(items: CartItem[]): CartOrderItem[] {
  return items.map(({ productId, color, size, quantity }) => ({
    productId,
    color,
    size,
    quantity,
  }));
}
