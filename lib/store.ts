import "server-only";

import { cacheLife, cacheTag, io } from "next/cache";
import { ObjectId, type WithId } from "mongodb";
import { productDescription } from "@/lib/catalog";
import { getDb } from "@/lib/mongodb";
import { seedCategories, seedProducts } from "@/lib/seed-data";
import { ensureUsers } from "@/lib/users";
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

const globalForSeed = globalThis as typeof globalThis & {
  _ridaSeedPromise?: Promise<void>;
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

export async function ensureSeed() {
  await io();

  if (!globalForSeed._ridaSeedPromise) {
    globalForSeed._ridaSeedPromise = seedIfEmpty().catch((error) => {
      globalForSeed._ridaSeedPromise = undefined;
      throw error;
    });
  }

  await globalForSeed._ridaSeedPromise;
}

async function seedIfEmpty() {
  await ensureUsers();
  const { categories, products } = await collections();

  await categories.createIndex({ slug: 1 }, { unique: true });
  await products.createIndex({ slug: 1 }, { unique: true });

  const now = new Date();
  const categoryCount = await categories.countDocuments();

  if (categoryCount === 0) {
    await categories.insertMany(
      seedCategories.map((category) => ({
        ...category,
        createdAt: now,
        updatedAt: now,
      })),
    );
  }

  const productCount = await products.countDocuments();
  if (productCount === 0) {
    const categoryMap = new Map(
      seedCategories.map((category) => [category.slug, category.name]),
    );

    await products.insertMany(
      seedProducts.map((product) => ({
        slug: product.slug,
        name: product.name,
        categorySlug: product.categorySlug,
        price: product.price,
        compareAt: product.compareAt,
        badge: product.badge,
        colors: product.colors,
        images: product.images,
        description: productDescription({
          id: product.slug,
          name: product.name,
          category: categoryMap.get(product.categorySlug) ?? product.categorySlug,
          categorySlug: product.categorySlug,
          price: product.price,
          compareAt: product.compareAt,
          colors: product.colors,
          image: product.images[0],
          images: product.images,
          description: "",
        }),
        colorfulBg: product.colorfulBg,
        featured: Boolean(product.featured),
        createdAt: now,
        updatedAt: now,
      })),
    );
  }

  await ensureCatalogLinks();
}

async function ensureCatalogLinks() {
  const { categories, products } = await collections();
  const now = new Date();
  const categoryMap = new Map(
    seedCategories.map((category) => [category.slug, category.name]),
  );

  for (const category of seedCategories) {
    await categories.updateOne(
      { slug: category.slug },
      {
        $setOnInsert: {
          ...category,
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true },
    );
  }

  for (const product of seedProducts) {
    const existing = await products.findOne({ slug: product.slug });
    if (existing) {
      if (typeof existing.featured !== "boolean") {
        await products.updateOne(
          { slug: product.slug },
          { $set: { featured: Boolean(product.featured), updatedAt: now } },
        );
      }
      continue;
    }

    await products.insertOne({
      slug: product.slug,
      name: product.name,
      categorySlug: product.categorySlug,
      price: product.price,
      compareAt: product.compareAt,
      badge: product.badge,
      colors: product.colors,
      images: product.images,
      description: productDescription({
        id: product.slug,
        name: product.name,
        category: categoryMap.get(product.categorySlug) ?? product.categorySlug,
        categorySlug: product.categorySlug,
        price: product.price,
        compareAt: product.compareAt,
        colors: product.colors,
        image: product.images[0],
        images: product.images,
        description: "",
      }),
      colorfulBg: product.colorfulBg,
      featured: Boolean(product.featured),
      createdAt: now,
      updatedAt: now,
    });
  }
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
  await ensureSeed();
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
  await ensureSeed();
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
  await ensureSeed();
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
  await ensureSeed();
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
  await ensureSeed();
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
  await ensureSeed();
  const { categories } = await collections();
  const docs = await categories.find().sort({ name: 1 }).toArray();
  return docs.map(toCategory);
}

export async function getAdminStats() {
  await ensureSeed();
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
