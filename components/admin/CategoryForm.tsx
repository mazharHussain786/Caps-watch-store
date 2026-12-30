"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import type { Category } from "@/lib/types";
import { useAutoSlug } from "@/lib/use-auto-slug";

type CategoryFormValues = {
  name: string;
  slug: string;
  copy: string;
};

export function CategoryForm({
  category,
  onSaved,
}: {
  category?: Category;
  onSaved: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [preview, setPreview] = useState(category?.image ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(category?.slug));

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    mode: "onTouched",
    defaultValues: {
      name: category?.name ?? "",
      slug: category?.slug ?? "",
      copy: category?.copy ?? "",
    },
  });

  const name = watch("name");
  const slug = watch("slug");
  const copy = watch("copy");

  useAutoSlug({
    name,
    slugTouched,
    setSlug: (value) => setValue("slug", value, { shouldValidate: true }),
  });

  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const canSubmit = Boolean(
    name.trim() &&
      slug.trim() &&
      copy.trim() &&
      (category || thumbnail) &&
      !pending,
  );

  function clearThumbnail() {
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setThumbnail(null);
    setPreview(category?.image ?? "");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function onSubmit(values: CategoryFormValues) {
    if (!canSubmit) return;
    setPending(true);
    setError("");

    const formData = new FormData();
    formData.set("name", values.name.trim());
    formData.set("slug", values.slug.trim());
    formData.set("copy", values.copy.trim());
    if (thumbnail) formData.set("thumbnail", thumbnail);

    const url = category
      ? `/api/admin/categories/${category.id}`
      : "/api/admin/categories";
    const response = await fetch(url, {
      method: category ? "PUT" : "POST",
      body: formData,
    });
    const data = (await response.json()) as { error?: string };

    setPending(false);
    if (!response.ok) {
      setError(data.error ?? "Could not save category.");
      return;
    }

    onSaved();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-xl space-y-5">
      <label className="block">
        <span className="text-sm font-semibold">Name</span>
        <input
          {...register("name", { required: "Category name is required." })}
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
        <span className="text-sm font-semibold">Short description</span>
        <input
          {...register("copy", { required: "Short description is required." })}
          className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-ink"
        />
        {errors.copy ? (
          <span className="mt-1 block text-xs text-clay">{errors.copy.message}</span>
        ) : null}
      </label>

      <label className="block">
        <span className="text-sm font-semibold">Thumbnail</span>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="mt-2 block w-full text-sm"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
            setThumbnail(file);
            setPreview(URL.createObjectURL(file));
          }}
        />
      </label>

      {preview ? (
        <div className="flex items-end gap-3">
          <div className="h-28 w-28 overflow-hidden rounded-full bg-neutral-100">
            {preview.startsWith("blob:") ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="" className="h-full w-full object-cover" />
            ) : (
              <Image
                src={preview}
                alt=""
                width={112}
                height={112}
                className="h-full w-full object-cover"
              />
            )}
          </div>
          {thumbnail ? (
            <button
              type="button"
              className="text-xs text-neutral-600 underline"
              onClick={clearThumbnail}
            >
              Remove
            </button>
          ) : null}
        </div>
      ) : null}

      {error ? <p className="text-sm text-clay">{error}</p> : null}

      <button
        type="submit"
        disabled={!canSubmit}
        className="h-11 bg-ink px-5 text-sm font-semibold text-white disabled:opacity-60"
      >
        {pending ? "Saving..." : category ? "Save category" : "Add category"}
      </button>
    </form>
  );
}
