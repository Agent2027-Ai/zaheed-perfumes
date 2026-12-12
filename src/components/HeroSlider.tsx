"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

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
    const t = setInterval(() => setIdx((i) => (i + 1) % slides.length), 5500);
    return () => clearInterval(t);
  }, [slides.length]);

  const current = slides[idx] || slides[0];
  if (!current) return null;

  return (
    <section className="relative overflow-hidden border-b py-10 sm:py-16" style={{ borderColor: "var(--border)" }}>
      <div className="hero-aura absolute -left-32 -top-24 h-[460px] w-[460px] rounded-full blur-3xl" />
      <div
        className="hero-aura absolute -right-24 bottom-0 h-[420px] w-[420px] rounded-full blur-3xl"
        style={{ animationDelay: "3s" }}
      />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
        {/* Left Editorial Copy */}
        <div className="lg:col-span-6">
          <div
            className="mb-4 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.24em]"
            style={{ borderColor: "var(--border-strong)", color: "var(--gold)", background: "var(--bg-card)" }}
          >
            <Sparkles className="h-3.5 w-3.5" /> {current.eyebrow}
          </div>

          <h1 className="font-serif text-4xl font-medium leading-[1.03] tracking-tight sm:text-6xl lg:text-7xl gold-shimmer">
            {current.headline}
          </h1>

          <p className="mt-4 max-w-lg text-sm leading-relaxed sm:text-base" style={{ color: "var(--text-muted)" }}>
            {current.sub}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href={current.ctaHref} className="btn-gold rounded-lg px-7 py-3.5 text-xs">
              {current.ctaLabel}
            </Link>
            <Link href={current.secondaryHref} className="btn-outline-gold rounded-lg px-6 py-3.5 text-xs">
              {current.secondaryLabel}
            </Link>
          </div>

          {/* Slide Dots + Arrows */}
          <div className="mt-8 flex items-center gap-4">
            <div className="flex items-center gap-2">
              {slides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIdx(i)}
                  aria-label={`Slide ${i + 1}`}
                  className="h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: i === idx ? 36 : 12,
                    background: i === idx ? "var(--gold-gradient)" : "var(--border-strong)",
                  }}
                />
              ))}
            </div>
            <div className="ml-auto flex gap-2 sm:ml-4">
              <button
                onClick={() => setIdx((i) => (i - 1 + slides.length) % slides.length)}
                className="flex h-9 w-9 items-center justify-center rounded-full border transition-colors"
                style={{ borderColor: "var(--border-strong)", color: "var(--gold)", background: "var(--bg-card)" }}
                aria-label="Previous slide"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setIdx((i) => (i + 1) % slides.length)}
                className="flex h-9 w-9 items-center justify-center rounded-full border transition-colors"
                style={{ borderColor: "var(--border-strong)", color: "var(--gold)", background: "var(--bg-card)" }}
                aria-label="Next slide"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Full-Bleed Visual Showcase */}
        <div className="relative lg:col-span-6">
          <Link
            href={current.ctaHref}
            className="lux-card lux-card-interactive group relative block aspect-[4/3.6] overflow-hidden rounded-3xl sm:aspect-[4/3.3]"
            style={{ borderColor: "var(--border-strong)" }}
          >
            <img
              key={current.image}
              src={current.image}
              alt={current.headline}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/95 via-black/55 to-transparent p-6 text-[#F5EFE2]">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#F0D27A]">
                  Zaheed Signature
                </span>
                <div className="mt-0.5 font-serif text-2xl font-semibold text-[#F0D27A] sm:text-3xl">
                  {current.priceTag}
                </div>
              </div>
              <span
                className="rounded-full border px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider"
                style={{ borderColor: "rgba(240,210,122,0.6)", color: "#F0D27A", background: "rgba(8,8,10,0.75)" }}
              >
                Shop Now →
              </span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
