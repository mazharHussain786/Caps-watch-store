import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { ObjectId, type WithId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import type {
  AdminCategory,
  AdminProduct,
  Category,
  PagedResult,
  Product,
  ProductBadge,
} from "@/lib/types";

type CategoryDoc = {
  slug: string;
  name: string;
  copy: string;
  image: string;
  createdAt: Date;
  updatedAt: Date;
};

type ProductDoc = {
  slug: string;
  name: string;
  categorySlug: string;
  price: number;
  compareAt: number;
  badge?: ProductBadge;
  colors: string[];
  images: string[];
  description: string;
  colorfulBg?: boolean;
  featured?: boolean;
  createdAt: Date;
  updatedAt: Date;
};

function toCategory(doc: WithId<CategoryDoc>): Category {
  return {
    id: doc._id.toString(),
    slug: doc.slug,
    name: doc.name,
    copy: doc.copy,
    image: doc.image,
  };
}

function toProduct(
  doc: WithId<ProductDoc>,
  categoryName: string,
): Product {
  const images = doc.images.length > 0 ? doc.images : ["/images/product-white-cap.jpg"];

  return {
    id: doc.slug,
    name: doc.name,
    category: categoryName,
    categorySlug: doc.categorySlug,
    price: doc.price,
    compareAt: doc.compareAt,
    badge: doc.badge,
    colors: doc.colors,
    image: images[0],
    images,
    description: doc.description,
    colorfulBg: doc.colorfulBg,
    featured: Boolean(doc.featured),
  };
}

async function collections() {
  const db = await getDb();
  return {
    categories: db.collection<CategoryDoc>("categories"),
    products: db.collection<ProductDoc>("products"),
  };
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("catalog");
  cacheTag("categories");

  const { categories } = await collections();
  const docs = await categories.find().sort({ name: 1 }).toArray();
  return docs.map(toCategory);
}

export async function getCategoryById(id: string) {
  if (!ObjectId.isValid(id)) return null;
  const { categories } = await collections();
  const doc = await categories.findOne({ _id: new ObjectId(id) });
  return doc ? toCategory(doc) : null;
}

export async function getCategoryBySlug(slug: string) {
  "use cache";
  cacheLife("catalog");
  cacheTag("categories");

  const { categories } = await collections();
  const doc = await categories.findOne({ slug });
  return doc ? toCategory(doc) : null;
}

export async function getProductsByCategory(slug: string): Promise<Product[]> {
  "use cache";
  cacheLife("catalog");
  cacheTag("products");
  cacheTag("categories");

  const { categories, products } = await collections();
  const [category, productDocs] = await Promise.all([
    categories.findOne({ slug }),
    products.find({ categorySlug: slug }).sort({ createdAt: -1 }).toArray(),
  ]);
  const categoryName = category?.name ?? slug;

  return productDocs.map((product) => toProduct(product, categoryName));
}

export async function getFeaturedProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("catalog");
  cacheTag("products");
  cacheTag("categories");

  const { categories, products } = await collections();
  const [categoryDocs, productDocs] = await Promise.all([
    categories.find().toArray(),
    products.find({ featured: true }).sort({ createdAt: -1 }).toArray(),
  ]);
  const names = new Map(categoryDocs.map((category) => [category.slug, category.name]));

  return productDocs.map((product) =>
    toProduct(product, names.get(product.categorySlug) ?? product.categorySlug),
  );
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("catalog");
  cacheTag("products");
  cacheTag("categories");

  const { categories, products } = await collections();
  const [categoryDocs, productDocs] = await Promise.all([
    categories.find().toArray(),
    products.find().sort({ createdAt: -1 }).toArray(),
  ]);
  const names = new Map(categoryDocs.map((category) => [category.slug, category.name]));

  return productDocs.map((product) =>
    toProduct(product, names.get(product.categorySlug) ?? product.categorySlug),
  );
}

export async function getProductBySlug(slug: string) {
  "use cache";
  cacheLife("catalog");
  cacheTag("products");
  cacheTag("categories");

  const { categories, products } = await collections();
  const product = await products.findOne({ slug });
  if (!product) return null;

  const category = await categories.findOne({ slug: product.categorySlug });
  return toProduct(product, category?.name ?? product.categorySlug);
}

export async function loadCatalog() {
  const [categories, products, featured] = await Promise.all([
    getCategories(),
    getProducts(),
    getFeaturedProducts(),
  ]);
  return { categories, products, featured };
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function pageParams(page: number, pageSize: number) {
  const safePage = Math.max(1, page);
  const safeSize = Math.min(24, Math.max(1, pageSize));
  return {
    page: safePage,
    pageSize: safeSize,
    skip: (safePage - 1) * safeSize,
  };
}

export async function listAdminProducts(query: {
  q?: string;
  page?: number;
  pageSize?: number;
}): Promise<PagedResult<AdminProduct>> {
  const { categories, products } = await collections();
  const { page, pageSize, skip } = pageParams(query.page ?? 1, query.pageSize ?? 8);
  const q = query.q?.trim() ?? "";
  const filter = q
    ? {
        $or: [
          { name: { $regex: escapeRegex(q), $options: "i" } },
          { slug: { $regex: escapeRegex(q), $options: "i" } },
        ],
      }
    : {};

  const [categoryDocs, productDocs, total] = await Promise.all([
    categories.find().toArray(),
    products.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(pageSize).toArray(),
    products.countDocuments(filter),
  ]);
  const names = new Map(categoryDocs.map((category) => [category.slug, category.name]));

  return {
    items: productDocs.map((product) => ({
      ...toProduct(product, names.get(product.categorySlug) ?? product.categorySlug),
      mongoId: product._id.toString(),
    })),
    total,
    page,
    pageSize,
    pages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getAdminProduct(id: string) {
  if (!ObjectId.isValid(id)) return null;
  const { categories, products } = await collections();
  const product = await products.findOne({ _id: new ObjectId(id) });
  if (!product) return null;
  const category = await categories.findOne({ slug: product.categorySlug });

  return {
    ...toProduct(product, category?.name ?? product.categorySlug),
    mongoId: product._id.toString(),
  };
}

export async function listAdminCategories(query: {
  q?: string;
  page?: number;
  pageSize?: number;
}): Promise<PagedResult<AdminCategory>> {
  const { categories, products } = await collections();
  const { page, pageSize, skip } = pageParams(query.page ?? 1, query.pageSize ?? 8);
  const q = query.q?.trim() ?? "";
  const filter = q
    ? {
        $or: [
          { name: { $regex: escapeRegex(q), $options: "i" } },
          { slug: { $regex: escapeRegex(q), $options: "i" } },
        ],
      }
    : {};

  const [docs, total] = await Promise.all([
    categories.find(filter).sort({ name: 1 }).skip(skip).limit(pageSize).toArray(),
    categories.countDocuments(filter),
  ]);

  const items = await Promise.all(
    docs.map(async (category) => ({
      ...toCategory(category),
      productCount: await products.countDocuments({ categorySlug: category.slug }),
    })),
  );

  return {
    items,
    total,
    page,
    pageSize,
    pages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getAdminCategoryOptions() {
  const { categories } = await collections();
  const docs = await categories.find().sort({ name: 1 }).toArray();
  return docs.map(toCategory);
}

export async function getAdminStats() {
  const { categories, products } = await collections();
  const [productCount, categoryCount] = await Promise.all([
    products.countDocuments(),
    categories.countDocuments(),
  ]);
  return { productCount, categoryCount };
}

export async function slugExists(
  collection: "products" | "categories",
  slug: string,
  excludeId?: string,
) {
  const cols = await collections();
  const query =
    excludeId && ObjectId.isValid(excludeId)
      ? { slug, _id: { $ne: new ObjectId(excludeId) } }
      : { slug };

  if (collection === "products") {
    return Boolean(await cols.products.findOne(query));
  }

  return Boolean(await cols.categories.findOne(query));
}

export async function insertCategory(input: Omit<CategoryDoc, "createdAt" | "updatedAt">) {
  const { categories } = await collections();
  const now = new Date();
  const result = await categories.insertOne({
    ...input,
    createdAt: now,
    updatedAt: now,
  });
  return result.insertedId.toString();
}

export async function updateCategory(
  id: string,
  input: Omit<CategoryDoc, "createdAt" | "updatedAt">,
) {
  const { categories } = await collections();
  await categories.updateOne(
    { _id: new ObjectId(id) },
    { $set: { ...input, updatedAt: new Date() } },
  );
}

export async function deleteCategory(id: string) {
  const { categories } = await collections();
  const category = await categories.findOne({ _id: new ObjectId(id) });
  if (!category) return null;
  await categories.deleteOne({ _id: category._id });
  return toCategory(category);
}

export async function insertProduct(input: Omit<ProductDoc, "createdAt" | "updatedAt">) {
  const { products } = await collections();
  const now = new Date();
  const result = await products.insertOne({
    ...input,
    createdAt: now,
    updatedAt: now,
  });
  return result.insertedId.toString();
}

export async function updateProduct(
  id: string,
  input: Omit<ProductDoc, "createdAt" | "updatedAt">,
) {
  const { products } = await collections();
  await products.updateOne(
    { _id: new ObjectId(id) },
    { $set: { ...input, updatedAt: new Date() } },
  );
}

export async function deleteProduct(id: string) {
  const { products } = await collections();
  const product = await products.findOne({ _id: new ObjectId(id) });
  if (!product) return null;
  await products.deleteOne({ _id: product._id });
  return product;
}

export async function countProductsInCategory(slug: string) {
  const { products } = await collections();
  return products.countDocuments({ categorySlug: slug });
}

export async function renameCategorySlug(previousSlug: string, nextSlug: string) {
  if (previousSlug === nextSlug) return;
  const { products } = await collections();
  await products.updateMany(
    { categorySlug: previousSlug },
    { $set: { categorySlug: nextSlug, updatedAt: new Date() } },
  );
}
