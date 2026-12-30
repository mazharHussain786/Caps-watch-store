export type ProductBadge = "Sale" | "New" | "Best Seller";
export type UserRole = "user" | "admin";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled";

export type OrderItem = {
  productId: string;
  name: string;
  image: string;
  color: string;
  size: string;
  quantity: number;
  price: number;
};

export type Order = {
  id: string;
  orderNumber: string;
  userId?: string;
  customer: {
    name: string;
    phone: string;
    city: string;
    address: string;
  };
  items: OrderItem[];
  subtotal: number;
  deliveryCharges: number;
  total: number;
  paymentMethod: "cod";
  paymentLabel: string;
  status: OrderStatus;
  createdAt: string;
};

export type Category = {
  id: string;
  slug: string;
  name: string;
  copy: string;
  image: string;
};

export type Product = {
  id: string;
  name: string;
  category: string;
  categorySlug: string;
  price: number;
  compareAt: number;
  badge?: ProductBadge;
  colors: string[];
  image: string;
  images: string[];
  description: string;
  colorfulBg?: boolean;
  featured?: boolean;
};

export type AdminProduct = Product & { mongoId: string };
export type AdminCategory = Category & { productCount: number };

export type PagedResult<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  pages: number;
};

export type StoreSettings = {
  name: string;
  address: string;
  codText: string;
  deliveryCharges: number;
};

export type NavItem = {
  href: string;
  label: string;
  enabled: boolean;
};
