"use client";

import { useForm } from "react-hook-form";

export function SearchBar({
  value,
  onChange,
  onSearch,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  placeholder: string;
}) {
  const { handleSubmit } = useForm<{ q: string }>({
    defaultValues: { q: value },
  });

  return (
    <form
      className="mt-4 flex gap-2"
      onSubmit={handleSubmit(() => onSearch())}
    >
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-10 flex-1 border border-neutral-300 px-3 text-sm outline-none focus:border-ink"
      />
      <button type="submit" className="bg-ink px-4 text-sm font-semibold text-white">
        Search
      </button>
    </form>
  );
}
