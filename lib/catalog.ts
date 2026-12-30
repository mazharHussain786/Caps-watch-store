import type { Product } from "@/lib/types";

export type { Category, Product, ProductBadge } from "@/lib/types";

export const navCategories = [
  { href: "/", label: "Home" },
  { href: "/categories/hard", label: "Hard Caps" },
  { href: "/categories/soft", label: "Soft Caps" },
  { href: "/categories/summer", label: "Summer Caps" },
  { href: "/categories/embroidered", label: "Embroidered" },
  { href: "/categories/imama-caps", label: "Imama" },
  { href: "/#contact", label: "Contact Us" },
] as const;

export const reviews = [
  {
    name: "Ahmed R.",
    city: "Karachi",
    product: "Classic White Cap",
    rating: 5,
    quote:
      "Cap naram hai aur size bilkul sahi aaya. Daily namaz ke liye perfect.",
  },
  {
    name: "Bilal K.",
    city: "Lahore",
    product: "Noor Embroidered Cap",
    rating: 5,
    quote:
      "Jummah ke liye li thi. Stitching saaf hai aur color photos jaisa hi hai.",
  },
  {
    name: "Usman S.",
    city: "Islamabad",
    product: "AirLite Mesh Grey",
    rating: 5,
    quote:
      "Garmi mein halki rehti hai. Delivery 3 din mein aa gayi, packing bhi theek thi.",
  },
  {
    name: "Hassan M.",
    city: "Faisalabad",
    product: "Navy Classic Cap",
    rating: 5,
    quote:
      "Navy color bohat classy lagta hai. Fitting tight nahi, namaz mein araam se rehti hai.",
  },
  {
    name: "Omar A.",
    city: "Multan",
    product: "Olive Hard Cap",
    rating: 4,
    quote:
      "Hard cap Jummah ke liye perfect shape mein rehti hai. Size chart follow kiya, bilkul sahi aaya.",
  },
  {
    name: "Saad N.",
    city: "Peshawar",
    product: "Camel Soft Cap",
    rating: 5,
    quote:
      "Camel shade unique hai. Kapra naram hai aur packing gift jaisi thi.",
  },
];

export const sizeChart = [
  { size: "21", inches: "21 – 21.5", cm: "53 – 55", fit: "Small" },
  { size: "22", inches: "22 – 22.5", cm: "56 – 57", fit: "Medium" },
  { size: "23", inches: "23 – 23.5", cm: "58 – 60", fit: "Large" },
  { size: "24", inches: "24 – 24.5", cm: "61 – 62", fit: "X-Large" },
];

export function formatPkr(amount: number) {
  return `Rs. ${amount.toLocaleString("en-PK")}`;
}

export function discountPercent(price: number, compareAt: number) {
  if (compareAt <= 0) return 0;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

export function relatedProducts(
  product: Product,
  products: Product[],
  limit = 4,
) {
  const sameCategory = products.filter(
    (item) => item.id !== product.id && item.categorySlug === product.categorySlug,
  );
  const others = products.filter(
    (item) => item.id !== product.id && item.categorySlug !== product.categorySlug,
  );

  return [...sameCategory, ...others].slice(0, limit);
}

export function productDescription(product: Product) {
  if (product.description.trim()) {
    return product.description;
  }

  const descriptions: Record<string, string> = {
    "Soft cotton":
      "Lightweight cotton namaz topi for daily salah. Soft on the head, easy to fold, and comfortable through long prayers.",
    "Soft Caps":
      "Lightweight cotton namaz topi for daily salah. Soft on the head, easy to fold, and comfortable through long prayers.",
    "Hard cap":
      "Structured prayer cap that holds its shape for Jummah and formal wear. Clean finish with a firm, refined look.",
    "Hard Caps":
      "Structured prayer cap that holds its shape for Jummah and formal wear. Clean finish with a firm, refined look.",
    "Summer mesh":
      "Breathable jali namaz topi for warm weather. Light, airy, and made for daily use in Pakistan’s heat.",
    "Summer Mesh":
      "Breathable jali namaz topi for warm weather. Light, airy, and made for daily use in Pakistan’s heat.",
    Embroidered:
      "Gift-ready embroidered prayer cap with neat stitch work. Suitable for Jummah, Eid, and special occasions.",
    "Imama Caps":
      "Classic imama wrap for Jummah and special occasions. Soft fabric with a neat, formal finish.",
  };

  return (
    descriptions[product.category] ??
    "Premium namaz topi made for daily salah, Jummah, and gifting across Pakistan."
  );
}
