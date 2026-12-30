export const PRODUCT_COLORS = [
  { name: "Black", value: "#1C1915" },
  { name: "White", value: "#F4F0E6" },
  { name: "Maroon", value: "#7A1F2B" },
  { name: "Navy", value: "#1F3A5F" },
  { name: "Olive", value: "#3F4A3C" },
  { name: "Brown", value: "#5C4636" },
  { name: "Camel", value: "#C4A574" },
  { name: "Mustard", value: "#D4A017" },
  { name: "Green", value: "#0F6B4C" },
  { name: "Grey", value: "#8A8680" },
  { name: "Red", value: "#B42318" },
  { name: "Blue", value: "#1D4E89" },
] as const;

export function normalizeColor(value: string) {
  return value.trim().toUpperCase();
}

export function colorName(value: string) {
  const normalized = normalizeColor(value);
  return (
    PRODUCT_COLORS.find((color) => normalizeColor(color.value) === normalized)
      ?.name ?? value
  );
}
