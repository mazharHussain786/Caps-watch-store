"use client";

import { useEffect, useRef } from "react";
import { slugify } from "@/lib/slug";

export function useAutoSlug({
  name,
  slugTouched,
  setSlug,
}: {
  name: string;
  slugTouched: boolean;
  setSlug: (value: string) => void;
}) {
  const setSlugRef = useRef(setSlug);
  setSlugRef.current = setSlug;

  useEffect(() => {
    if (slugTouched) return;

    const timer = window.setTimeout(() => {
      setSlugRef.current(slugify(name));
    }, 2000);

    return () => window.clearTimeout(timer);
  }, [name, slugTouched]);
}
