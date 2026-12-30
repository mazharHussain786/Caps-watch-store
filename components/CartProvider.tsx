"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { Product } from "@/lib/types";
import {
  CART_EVENT,
  CART_STORAGE_KEY,
  MAX_CART_QUANTITY,
  cartCount,
  cartLineKey,
  parseCart,
  type CartItem,
} from "@/lib/cart";

type CartContextValue = {
  items: CartItem[];
  products: Product[];
  productsReady: boolean;
  count: number;
  addItem: (item: CartItem) => void;
  updateQuantity: (
    line: Pick<CartItem, "productId" | "color" | "size">,
    quantity: number,
  ) => void;
  removeItem: (line: Pick<CartItem, "productId" | "color" | "size">) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const EMPTY_CART: CartItem[] = [];

let cachedRaw = "";
let cachedItems: CartItem[] = EMPTY_CART;

function readCart(): CartItem[] {
  const raw = window.localStorage.getItem(CART_STORAGE_KEY) ?? "[]";
  if (raw === cachedRaw) return cachedItems;
  cachedRaw = raw;
  cachedItems = parseCart(raw);
  return cachedItems;
}

function writeCart(items: CartItem[]) {
  const raw = JSON.stringify(items);
  window.localStorage.setItem(CART_STORAGE_KEY, raw);
  cachedRaw = raw;
  cachedItems = items;
  window.dispatchEvent(new Event(CART_EVENT));
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(CART_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(CART_EVENT, onStoreChange);
  };
}

function getServerSnapshot() {
  return EMPTY_CART;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, readCart, getServerSnapshot);
  const [products, setProducts] = useState<Product[]>([]);
  const [productsReady, setProductsReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/products")
      .then((response) => response.json())
      .then((data: { products?: Product[] }) => {
        if (!cancelled) {
          setProducts(data.products ?? []);
          setProductsReady(true);
        }
      })
      .catch(() => {
        if (!cancelled) setProductsReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const addItem = useCallback((item: CartItem) => {
    const current = readCart();
    const key = cartLineKey(item);
    const existing = current.find((line) => cartLineKey(line) === key);
    const next = existing
      ? current.map((line) =>
          cartLineKey(line) === key
            ? {
                ...line,
                quantity: Math.min(
                  MAX_CART_QUANTITY,
                  line.quantity + item.quantity,
                ),
              }
            : line,
        )
      : [
          ...current,
          {
            ...item,
            quantity: Math.min(MAX_CART_QUANTITY, Math.max(1, item.quantity)),
          },
        ];

    writeCart(next);
  }, []);

  const updateQuantity = useCallback(
    (
      line: Pick<CartItem, "productId" | "color" | "size">,
      quantity: number,
    ) => {
      const key = cartLineKey(line);
      if (quantity < 1) {
        writeCart(readCart().filter((item) => cartLineKey(item) !== key));
        return;
      }

      writeCart(
        readCart().map((item) =>
          cartLineKey(item) === key
            ? {
                ...item,
                quantity: Math.min(MAX_CART_QUANTITY, quantity),
              }
            : item,
        ),
      );
    },
    [],
  );

  const removeItem = useCallback(
    (line: Pick<CartItem, "productId" | "color" | "size">) => {
      const key = cartLineKey(line);
      writeCart(readCart().filter((item) => cartLineKey(item) !== key));
    },
    [],
  );

  const clearCart = useCallback(() => {
    writeCart([]);
  }, []);

  const value = useMemo(
    () => ({
      items,
      products,
      productsReady,
      count: cartCount(items),
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, products, productsReady, addItem, updateQuantity, removeItem, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}
