"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Slide {
  eyebrow: string;
  headline: string;
  sub: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  priceTag: string;
  image: string;
  accentImg: string;
}

export function HeroSlider({ slides }: { slides: Slide[] }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [slides.length]);

  const current = slides[idx] || slides[0];
  if (!current) return null;

  return (
    <section
      aria-label="Featured fragrances"
      className="border-b py-12 sm:py-20"
      style={{ borderColor: "var(--border)", background: "var(--bg-elevated)" }}
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14">
        {/* Left Editorial Copy */}
        <div className="lg:col-span-6">
          <h2
            className="font-serif text-4xl font-light leading-[1.08] tracking-[-0.02em] sm:text-5xl lg:text-6xl"
            style={{ color: "var(--text)" }}
          >
            {current.headline}
          </h2>

          <p className="mt-5 max-w-[56ch] text-sm leading-relaxed sm:text-base" style={{ color: "var(--text-muted)" }}>
            {current.sub}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href={current.ctaHref} className="btn-gold px-7 py-3.5 text-xs">
              {current.ctaLabel}
            </Link>
            <Link href={current.secondaryHref} className="btn-outline-gold px-6 py-3.5 text-xs">
              {current.secondaryLabel}
            </Link>
          </div>

          {/* Slide Controls */}
          <div className="mt-10 flex items-center gap-4">
            <div className="flex items-center gap-2" role="tablist" aria-label="Featured slides">
              {slides.map((s, i) => (
                <button
                  key={s.headline}
                  type="button"
                  role="tab"
                  aria-selected={i === idx}
                  onClick={() => setIdx(i)}
                  aria-label={`Show slide ${i + 1}: ${s.headline}`}
                  className="h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: i === idx ? 32 : 10,
                    background: i === idx ? "var(--gold)" : "var(--border-strong)",
                  }}
                />
              ))}
            </div>
            <div className="ml-auto flex gap-2 sm:ml-4">
              <button
                type="button"
                onClick={() => setIdx((i) => (i - 1 + slides.length) % slides.length)}
                className="flex h-10 w-10 items-center justify-center rounded-full border transition-colors hover:border-[var(--gold)]"
                style={{ borderColor: "var(--border-strong)", color: "var(--gold)", background: "var(--bg-card)" }}
                aria-label="Previous slide"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIdx((i) => (i + 1) % slides.length)}
                className="flex h-10 w-10 items-center justify-center rounded-full border transition-colors hover:border-[var(--gold)]"
                style={{ borderColor: "var(--border-strong)", color: "var(--gold)", background: "var(--bg-card)" }}
                aria-label="Next slide"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Showcase Visual */}
        <div className="lg:col-span-6">
          <Link
            href={current.ctaHref}
            className="lux-card lux-card-interactive group relative block aspect-[4/3.4] overflow-hidden rounded-2xl"
          >
            <img
              key={current.image}
              src={current.image}
              alt={current.headline}
              className="animate-image-swap h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/90 via-black/45 to-transparent p-6">
              <div>
                <div className="tabular-nums font-serif text-2xl font-medium text-[#f5f0e6] sm:text-3xl">
                  {current.priceTag}
                </div>
              </div>
              <span
                className="rounded-full border px-4 py-1.5 text-[11px] font-semibold tracking-wide"
                style={{
                  borderColor: "rgba(230, 199, 103, 0.55)",
                  color: "#e6c767",
                  background: "rgba(10, 9, 8, 0.78)",
                }}
              >
                Explore
              </span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
