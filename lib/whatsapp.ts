import { cartSubtotal, type CartLine } from "@/lib/cart";
import { formatPkr } from "@/lib/catalog";

export const WHATSAPP_NUMBER = "923001234567";

export function buildWhatsAppOrderMessage(
  lines: CartLine[],
  options?: { deliveryCharges?: number; codText?: string },
) {
  const items = lines
    .map(({ item, product }, index) => {
      const lineTotal = formatPkr(product.price * item.quantity);
      return [
        `${index + 1}. ${product.name}`,
        `Color: ${item.color}`,
        `Size: ${item.size}`,
        `Qty: ${item.quantity}`,
        `Price: ${lineTotal}`,
      ].join("\n");
    })
    .join("\n\n");

  const subtotal = cartSubtotal(lines);
  const deliveryCharges = options?.deliveryCharges ?? 0;
  const total = subtotal + deliveryCharges;

  return [
    "Assalam o Alaikum, I want to place this order:",
    "",
    items,
    "",
    `Subtotal: ${formatPkr(subtotal)}`,
    `Delivery: ${deliveryCharges === 0 ? "Free" : formatPkr(deliveryCharges)}`,
    `Total: ${formatPkr(total)}`,
    `Payment: ${options?.codText?.trim() || "Cash on delivery"}`,
  ].join("\n");
}

export function whatsappOrderUrl(
  lines: CartLine[],
  options?: { deliveryCharges?: number; codText?: string },
) {
  const text = encodeURIComponent(buildWhatsAppOrderMessage(lines, options));
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}
