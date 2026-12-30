export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function slugWithSuffix(base: string, n: number) {
  if (n <= 1) return base;
  const suffix = `-${n}`;
  return `${base.slice(0, Math.max(1, 80 - suffix.length))}${suffix}`;
}
