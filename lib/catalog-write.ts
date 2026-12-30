import "server-only";

import { revalidatePath, revalidateTag } from "next/cache";
import { refreshNavbar } from "@/lib/navbar";
import { slugify, slugWithSuffix } from "@/lib/slug";
import {
  countProductsInCategory,
  deleteCategory,
  deleteProduct,
  getAdminProduct,
  getCategoryById,
  insertCategory,
  insertProduct,
  renameCategorySlug,
  slugExists,
  updateCategory,
  updateProduct,
} from "@/lib/store";
import type { ProductBadge } from "@/lib/types";
import {
  deleteUploadedImages,
  filesFromForm,
  saveUploadedImages,
} from "@/lib/uploads";

const BADGES = new Set(["Sale", "New", "Best Seller"]);

export function refreshCatalog() {
  revalidateTag("products", { expire: 0 });
  revalidateTag("categories", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/(store)/categories/[slug]", "page");
  revalidatePath("/(store)/products/[id]", "page");
  refreshNavbar();
}

function parseColors(value: string) {
  return value
    .split(",")
    .map((color) => color.trim())
    .filter(Boolean);
}

function parseBadge(value: string): ProductBadge | undefined {
  return BADGES.has(value) ? (value as ProductBadge) : undefined;
}

async function uniqueSlug(
  collection: "products" | "categories",
  requested: string,
  fallbackName: string,
  excludeId?: string,
) {
  const base = slugify(requested) || slugify(fallbackName) || "item";
  let n = 1;
  let slug = slugWithSuffix(base, n);

  while (await slugExists(collection, slug, excludeId)) {
    n += 1;
    slug = slugWithSuffix(base, n);
  }

  return slug;
}

export async function saveCategory(formData: FormData, id?: string) {
  const name = String(formData.get("name") ?? "").trim();
  const copy = String(formData.get("copy") ?? "").trim();
  const thumbnail = filesFromForm(formData, "thumbnail")[0];
  const existing = id ? await getCategoryById(id) : null;

  if (!name) return { error: "Category name is required." };
  if (!copy) return { error: "Short description is required." };
  if (!id && !thumbnail) return { error: "Category thumbnail is required." };
  if (id && !existing) return { error: "Category not found." };

  const requestedSlug = String(formData.get("slug") ?? "").trim();
  const slug = await uniqueSlug(
    "categories",
    requestedSlug || existing?.slug || name,
    name,
    id,
  );

  let image = existing?.image ?? "";

  try {
    if (thumbnail) {
      const [uploaded] = await saveUploadedImages([thumbnail]);
      image = uploaded;
    }

    if (id && existing) {
      await updateCategory(id, { slug, name, copy, image });
      await renameCategorySlug(existing.slug, slug);
      if (thumbnail) await deleteUploadedImages([existing.image]);
    } else {
      await insertCategory({ slug, name, copy, image });
    }
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Could not save category.",
    };
  }

  refreshCatalog();
  return { ok: true as const };
}

export async function removeCategoryById(id: string) {
  const category = await getCategoryById(id);
  if (!category) return { error: "Category not found." };

  const productCount = await countProductsInCategory(category.slug);
  if (productCount > 0) {
    return { error: "Move or delete products in this category first." };
  }

  await deleteCategory(id);
  await deleteUploadedImages([category.image]);
  refreshCatalog();
  return { ok: true as const };
}

async function parseProductForm(
  formData: FormData,
  existing?: { id: string; mongoId: string } | null,
) {
  const name = String(formData.get("name") ?? "").trim();
  const requestedSlug = String(formData.get("slug") ?? "").trim();
  const slug = await uniqueSlug(
    "products",
    requestedSlug || existing?.id || name,
    name,
    existing?.mongoId,
  );
  const categorySlug = String(formData.get("categorySlug") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const price = Number(formData.get("price"));
  const compareAt = Number(formData.get("compareAt"));
  const colors = parseColors(String(formData.get("colors") ?? ""));
  const badge = parseBadge(String(formData.get("badge") ?? ""));
  const featured = formData.get("featured") === "on";

  if (!name) return { error: "Product name is required." };
  if (!categorySlug) return { error: "Choose a category." };
  if (!Number.isFinite(price) || price <= 0) {
    return { error: "Enter a valid discounted price." };
  }
  if (!Number.isFinite(compareAt) || compareAt <= 0) {
    return { error: "Enter a valid original price." };
  }
  if (colors.length === 0) return { error: "Add at least one color." };
  if (!(await slugExists("categories", categorySlug))) {
    return { error: "Selected category was not found." };
  }

  return {
    slug,
    name,
    categorySlug,
    price: Math.round(price),
    compareAt: Math.round(compareAt),
    badge,
    colors,
    description,
    featured,
  };
}

export async function saveProduct(formData: FormData, id?: string) {
  const existing = id ? await getAdminProduct(id) : null;
  if (id && !existing) return { error: "Product not found." };

  const parsed = await parseProductForm(formData, existing);
  if ("error" in parsed) return parsed;

  const keepImages = formData
    .getAll("keepImages")
    .map((value) => String(value))
    .filter(Boolean);
  const newFiles = filesFromForm(formData, "images");

  try {
    const savedImages = await saveUploadedImages(newFiles);
    const images = id ? [...keepImages, ...savedImages] : savedImages;
    if (images.length === 0) return { error: "Add at least one product image." };

    if (id && existing) {
      await updateProduct(id, {
        ...parsed,
        images,
        colorfulBg: Boolean(existing.colorfulBg),
      });
      const removed = existing.images.filter((image) => !images.includes(image));
      await deleteUploadedImages(removed);
    } else {
      await insertProduct({ ...parsed, images, colorfulBg: false });
    }
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Could not save product.",
    };
  }

  refreshCatalog();
  return { ok: true as const };
}

export async function removeProductById(id: string) {
  const product = await deleteProduct(id);
  if (product) await deleteUploadedImages(product.images);
  refreshCatalog();
  return { ok: true as const };
}
