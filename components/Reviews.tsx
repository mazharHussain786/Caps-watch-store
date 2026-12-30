"use client";

import Image from "next/image";
import { useRef } from "react";
import { reviews } from "@/lib/catalog";
import type { Product } from "@/lib/types";

function Stars({ rating }: { rating: number }) {
  return (
    <p
      className="shrink-0 text-[13px] tracking-[0.12em] text-amber-500"
      aria-label={`${rating} out of 5 stars`}
    >
      {"★".repeat(rating)}
      <span className="text-neutral-300">{"★".repeat(5 - rating)}</span>
    </p>
  );
}

export function Reviews({ products }: { products: Product[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const average =
    reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;

  function scrollReviews(direction: -1 | 1) {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const card = scroller.querySelector("blockquote");
    const gap = 16;
    const amount = card
      ? card.getBoundingClientRect().width + gap
      : scroller.clientWidth * 0.8;

    scroller.scrollBy({ left: direction * amount, behavior: "smooth" });
  }

  return (
    <section id="reviews" className="bg-neutral-50 py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">
              What customers say
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-ink">
              Customer reviews
            </h2>
            <p className="mt-2 text-sm text-neutral-600">
              {average.toFixed(1)} average · {reviews.length} reviews
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous reviews"
              onClick={() => scrollReviews(-1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-300 bg-white text-lg text-ink transition hover:border-ink"
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Next reviews"
              onClick={() => scrollReviews(1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-300 bg-white text-lg text-ink transition hover:border-ink"
            >
              ›
            </button>
          </div>
        </div>

        <div
          ref={scrollerRef}
          className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {reviews.map((review) => {
            const product = products.find((item) => item.name === review.product);

            return (
              <blockquote
                key={review.name}
                className="flex w-[86%] shrink-0 snap-start flex-col border border-neutral-200 bg-white p-5 sm:w-[70%] md:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.7rem)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-ink">{review.name}</p>
                    <p className="mt-0.5 text-xs text-neutral-500">{review.city}</p>
                  </div>
                  <Stars rating={review.rating} />
                </div>
                <p className="mt-4 flex-1 text-sm leading-7 text-neutral-700">
                  {review.quote}
                </p>
                {product ? (
                  <footer className="mt-5 flex items-center gap-3 border-t border-neutral-100 pt-4">
                    <div
                      className={`h-12 w-12 shrink-0 overflow-hidden bg-neutral-50 ${
                        product.colorfulBg ? "" : "p-1"
                      }`}
                    >
                      <Image
                        src={product.image}
                        alt={product.name}
                        width={96}
                        height={96}
                        className={`h-full w-full ${
                          product.colorfulBg ? "object-cover" : "object-contain"
                        }`}
                      />
                    </div>
                    <p className="text-sm font-medium text-ink">{product.name}</p>
                  </footer>
                ) : null}
              </blockquote>
            );
          })}
        </div>
      </div>
    </section>
  );
}
