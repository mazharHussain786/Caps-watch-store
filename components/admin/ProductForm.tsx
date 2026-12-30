"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import {
  PRODUCT_COLORS,
  colorName,
  normalizeColor,
} from "@/lib/product-colors";
import type { Category, Product } from "@/lib/types";
import { useAutoSlug } from "@/lib/use-auto-slug";

type ProductFormValues = {
  name: string;
  slug: string;
  categorySlug: string;
  price: string;
  compareAt: string;
  badge: string;
  description: string;
  featured: boolean;
};

type NewImage = {
  file: File;
  preview: string;
};

export function ProductForm({
  categories,
  product,
  onSaved,
}: {
  categories: Category[];
  product?: Product & { mongoId?: string };
  onSaved: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const newImagesRef = useRef<NewImage[]>([]);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [keptImages, setKeptImages] = useState(product?.images ?? []);
  const [newImages, setNewImages] = useState<NewImage[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>(
    product?.colors?.length ? product.colors : ["#1C1915"],
  );
  const [customColor, setCustomColor] = useState("#1C1915");
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(Boolean(product?.id));

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProductFormValues>({
    mode: "onTouched",
    defaultValues: {
      name: product?.name ?? "",
      slug: product?.id ?? "",
      categorySlug: product?.categorySlug ?? "",
      price: product?.price ? String(product.price) : "",
      compareAt: product?.compareAt ? String(product.compareAt) : "",
      badge: product?.badge ?? "",
      description: product?.description ?? "",
      featured: Boolean(product?.featured),
    },
  });

  const name = watch("name");
  const slug = watch("slug");
  const categorySlug = watch("categorySlug");
  const price = watch("price");
  const compareAt = watch("compareAt");

  useAutoSlug({
    name,
    slugTouched,
    setSlug: (value) => setValue("slug", value, { shouldValidate: true }),
  });

  newImagesRef.current = newImages;

  useEffect(() => {
    return () => {
      newImagesRef.current.forEach((image) => URL.revokeObjectURL(image.preview));
    };
  }, []);

  const canSubmit = Boolean(
    name.trim() &&
      slug.trim() &&
      categorySlug &&
      Number(price) > 0 &&
      Number(compareAt) > 0 &&
      selectedColors.length > 0 &&
      keptImages.length + newImages.length > 0 &&
      !pending,
  );

  function addFiles(files: File[]) {
    if (files.length === 0) return;
    setNewImages((current) => [
      ...current,
      ...files.map((file) => ({
        file,
        preview: URL.createObjectURL(file),
      })),
    ]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function removeNewImage(preview: string) {
    setNewImages((current) => {
      const next = current.filter((image) => image.preview !== preview);
      const removed = current.find((image) => image.preview === preview);
      if (removed) URL.revokeObjectURL(removed.preview);
      return next;
    });
  }

  async function onSubmit(values: ProductFormValues) {
    if (!canSubmit) return;
    setPending(true);
    setError("");

    const formData = new FormData();
    formData.set("name", values.name.trim());
    formData.set("slug", values.slug.trim());
    formData.set("categorySlug", values.categorySlug);
    formData.set("price", values.price);
    formData.set("compareAt", values.compareAt);
    formData.set("badge", values.badge);
    formData.set("description", values.description);
    formData.set("colors", selectedColors.join(", "));
    if (values.featured) formData.set("featured", "on");
    keptImages.forEach((image) => formData.append("keepImages", image));
    newImages.forEach((image) => formData.append("images", image.file));

    const url = product?.mongoId
      ? `/api/admin/products/${product.mongoId}`
      : "/api/admin/products";
    const response = await fetch(url, {
      method: product?.mongoId ? "PUT" : "POST",
      body: formData,
    });
    const data = (await response.json()) as { error?: string };

    setPending(false);
    if (!response.ok) {
      setError(data.error ?? "Could not save product.");
      return;
    }

    onSaved();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl space-y-5">
      <label className="block">
        <span className="text-sm font-semibold">Name</span>
        <input
          {...register("name", { required: "Product name is required." })}
          className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-ink"
        />
        {errors.name ? (
          <span className="mt-1 block text-xs text-clay">{errors.name.message}</span>
        ) : null}
      </label>

      <label className="block">
        <span className="text-sm font-semibold">Slug</span>
        <input
          {...register("slug", {
            required: "Slug is required.",
            onChange: (event) => {
              setSlugTouched(event.target.value.trim().length > 0);
            },
          })}
          className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-ink"
        />
        <span className="mt-1 block text-xs text-neutral-500">
          Fills in from the name 2 seconds after you stop typing.
        </span>
        {errors.slug ? (
          <span className="mt-1 block text-xs text-clay">{errors.slug.message}</span>
        ) : null}
      </label>

      <label className="block">
        <span className="text-sm font-semibold">Category</span>
        <select
          {...register("categorySlug", { required: "Choose a category." })}
          className="mt-2 h-11 w-full border border-neutral-300 bg-white px-3 text-sm outline-none focus:border-ink"
        >
          <option value="" disabled>
            Select category
          </option>
          {categories.map((category) => (
            <option key={category.slug} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold">Discounted price</span>
          <input
            type="number"
            min="1"
            {...register("price", { required: "Enter a discounted price." })}
            className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-ink"
          />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Original price</span>
          <input
            type="number"
            min="1"
            {...register("compareAt", { required: "Enter an original price." })}
            className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-ink"
          />
        </label>
      </div>

      <label className="block">
        <span className="text-sm font-semibold">Badge</span>
        <select
          {...register("badge")}
          className="mt-2 h-11 w-full border border-neutral-300 bg-white px-3 text-sm outline-none focus:border-ink"
        >
          <option value="">None</option>
          <option value="Sale">Sale</option>
          <option value="New">New</option>
          <option value="Best Seller">Best Seller</option>
        </select>
      </label>

      <div>
        <p className="text-sm font-semibold">Colors</p>
        <p className="mt-1 text-xs text-neutral-500">
          Select the cap colors by name. You can pick more than one.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {PRODUCT_COLORS.map((color) => {
            const selected = selectedColors.some(
              (value) => normalizeColor(value) === normalizeColor(color.value),
            );
            return (
              <button
                key={color.value}
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  setSelectedColors((current) =>
                    selected
                      ? current.filter(
                          (value) =>
                            normalizeColor(value) !== normalizeColor(color.value),
                        )
                      : [...current, color.value],
                  )
                }
                className={`inline-flex items-center gap-2 border px-3 py-2 text-sm ${
                  selected
                    ? "border-ink bg-neutral-50"
                    : "border-neutral-300 bg-white"
                }`}
              >
                <span
                  className="h-4 w-4 rounded-full border border-neutral-300"
                  style={{ backgroundColor: color.value }}
                />
                {color.name}
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            type="color"
            value={customColor}
            onChange={(event) => setCustomColor(event.target.value)}
            aria-label="Custom color"
            className="h-10 w-12 cursor-pointer border border-neutral-300 bg-white p-1"
          />
          <button
            type="button"
            className="h-10 border border-neutral-300 px-3 text-sm"
            onClick={() =>
              setSelectedColors((current) =>
                current.some(
                  (value) => normalizeColor(value) === normalizeColor(customColor),
                )
                  ? current
                  : [...current, customColor],
              )
            }
          >
            Add custom color
          </button>
        </div>
        {selectedColors.length > 0 ? (
          <p className="mt-2 text-xs text-neutral-500">
            Selected: {selectedColors.map((color) => colorName(color)).join(", ")}
          </p>
        ) : (
          <p className="mt-2 text-xs text-clay">Select at least one color.</p>
        )}
      </div>

      <label className="block">
        <span className="text-sm font-semibold">Description</span>
        <textarea
          rows={4}
          {...register("description")}
          className="mt-2 w-full border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-ink"
        />
      </label>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...register("featured")} />
        Featured on homepage
      </label>

      {keptImages.length > 0 ? (
        <div>
          <p className="text-sm font-semibold">Current images</p>
          <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
            {keptImages.map((image) => (
              <div key={image}>
                <div className="aspect-square overflow-hidden bg-neutral-100">
                  <Image
                    src={image}
                    alt=""
                    width={200}
                    height={200}
                    className="h-full w-full object-cover"
                  />
                </div>
                <button
                  type="button"
                  className="mt-1 text-xs text-neutral-600 underline"
                  onClick={() => setPendingImage(image)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <label className="block">
        <span className="text-sm font-semibold">
          {product ? "Add more images" : "Product images"}
        </span>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          className="mt-2 block w-full text-sm"
          onChange={(event) => addFiles(Array.from(event.target.files ?? []))}
        />
        <span className="mt-1 block text-xs text-neutral-500">
          You can select multiple pictures. First image is used as the cover.
        </span>
      </label>

      {newImages.length > 0 ? (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {newImages.map((image) => (
            <div key={image.preview}>
              <div className="aspect-square overflow-hidden bg-neutral-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.preview}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>
              <button
                type="button"
                className="mt-1 text-xs text-neutral-600 underline"
                onClick={() => removeNewImage(image.preview)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {error ? <p className="text-sm text-clay">{error}</p> : null}

      <button
        type="submit"
        disabled={!canSubmit}
        className="h-11 bg-ink px-5 text-sm font-semibold text-white disabled:opacity-60"
      >
        {pending ? "Saving..." : product ? "Save product" : "Add product"}
      </button>

      <ConfirmDialog
        open={Boolean(pendingImage)}
        title="Remove image?"
        message="This image will be removed from the product when you save."
        confirmLabel="Remove"
        onCancel={() => setPendingImage(null)}
        onConfirm={() => {
          if (!pendingImage) return;
          setKeptImages((current) =>
            current.filter((item) => item !== pendingImage),
          );
          setPendingImage(null);
        }}
      />
    </form>
  );
}
