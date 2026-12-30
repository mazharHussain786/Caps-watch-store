"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import type { Category } from "@/lib/types";

export function CategoryGrid({ categories }: { categories: Category[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  function scrollCategories(direction: -1 | 1) {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const card = scroller.querySelector("a, [data-category-card]");
    const gap = 24;
    const amount = card
      ? card.getBoundingClientRect().width + gap
      : scroller.clientWidth * 0.7;

    scroller.scrollBy({ left: direction * amount, behavior: "smooth" });
  }

  return (
    <section id="categories" className="mx-auto max-w-6xl overflow-x-hidden px-4 py-14 sm:px-6">
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-2xl font-semibold text-ink">Shop by category</h2>
        <Link href="/#collection" className="text-sm text-neutral-600 underline">
          View all
        </Link>
      </div>

      <div className="relative mt-8">
        <button
          type="button"
          aria-label="Previous categories"
          onClick={() => scrollCategories(-1)}
          className="absolute left-1 top-[4.5rem] z-10 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-neutral-300 bg-white text-lg text-ink shadow-sm transition hover:border-ink sm:top-[5.5rem]"
        >
          ‹
        </button>
        <button
          type="button"
          aria-label="Next categories"
          onClick={() => scrollCategories(1)}
          className="absolute right-1 top-[4.5rem] z-10 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-neutral-300 bg-white text-lg text-ink shadow-sm transition hover:border-ink sm:top-[5.5rem]"
        >
          ›
        </button>

        <div
          ref={scrollerRef}
          className="flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth px-6 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/categories/${category.slug}`}
              prefetch
              data-category-card=""
              className="group flex w-[46%] shrink-0 snap-start cursor-pointer flex-col items-center text-center sm:w-[32%] lg:w-[28%]"
            >
              <div className="h-36 w-36 overflow-hidden rounded-full bg-neutral-50 sm:h-44 sm:w-44">
                <Image
                  src={category.image}
                  alt={category.name}
                  width={700}
                  height={700}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <h3 className="mt-4 text-sm font-medium text-ink">{category.name}</h3>
              <p className="mt-1 text-sm text-neutral-600">{category.copy}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
