"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, Star } from "lucide-react";
import { useApp } from "./Providers";
import { getVariantImage } from "@/lib/format";

export { getVariantImage };

export interface StoreProduct {
  id: string;
  slug: string;
  title: string;
  category: string;
  shortDescription: string;
  images: string[];
  variants: { id: string; label: string; price: number; compareAtPrice: number | null; stock: number }[];
}

function getScentMeta(product: StoreProduct) {
  const txt = `${product.title} ${product.shortDescription} ${product.category}`.toLowerCase();
  if (product.category === "Gift Set" || /gift/.test(txt)) {
    return {
      mood: "Most Gifted · Luxury Box",
      notes: "Curated Signature Presentation",
      rating: "5.0",
      reviews: 74,
    };
  }
  if (/african/.test(txt)) {
    return {
      mood: "Strong · Evening · 12h+",
      notes: "Oud · Caramel · Vanilla",
      rating: "4.9",
      reviews: 184,
    };
  }
  if (/seduction/.test(txt)) {
    return {
      mood: "Beast Mode · Night · 12h+",
      notes: "Golden Honey · Lavender · Tobacco",
      rating: "4.8",
      reviews: 129,
    };
  }
  if (/baddie/.test(txt)) {
    return {
      mood: "For Her · Date Night · 10h+",
      notes: "Clementine · Jasmine · Amber Vanilla",
      rating: "4.9",
      reviews: 96,
    };
  }
  if (/rizz/.test(txt)) {
    return {
      mood: "Bold · Party · 12h+",
      notes: "Peach · Candied Rose · Sandalwood",
      rating: "4.9",
      reviews: 112,
    };
  }
  if (/purple/.test(txt)) {
    return {
      mood: "Royal Oudh · Festive · 12h+",
      notes: "Smoky Oudh · Saffron · Sweet Amber",
      rating: "4.9",
      reviews: 141,
    };
  }
  if (/velvet/.test(txt)) {
    return {
      mood: "All-Day · Signature · 10h+",
      notes: "Warm Woods · Musk · Velvety Vanilla",
      rating: "4.8",
      reviews: 108,
    };
  }
  if (/aqua/.test(txt)) {
    return {
      mood: "Fresh · Office & Daily · 8h+",
      notes: "Marine Citrus · Mint · White Musk",
      rating: "4.8",
      reviews: 87,
    };
  }
  if (/peach/.test(txt)) {
    return {
      mood: "Sweet · Brunch & Date · 10h+",
      notes: "Juicy Peach · Floral Heart · Vanilla",
      rating: "4.9",
      reviews: 91,
    };
  }
  return {
    mood: "Extrait · Long Lasting · 12h+",
    notes: "Arabian Woods · Warm Amber · Musk",
    rating: "4.8",
    reviews: 82,
  };
}

export function ProductCard({ product }: { product: StoreProduct }) {
  const { addToCart, wishlist, toggleWishlist } = useApp();
  const saved = wishlist.includes(product.id);
  const sortedVars = [...product.variants]
    .filter((v) => !/20\s*ml/i.test(v.label))
    .sort((a, b) => a.price - b.price);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const activeVar = sortedVars[selectedIdx] || sortedVars[0];
  const displayImg = getVariantImage(product.images, activeVar?.label || "");
  const hoverImg =
    product.images.find((img) => img && img !== displayImg) || null;

  const totalStock = sortedVars.reduce((s, v) => s + v.stock, 0);
  const isOut = !activeVar || activeVar.stock <= 0;
  const lowStock = !isOut && activeVar.stock <= 6;
  const meta = getScentMeta(product);

  const discountPct =
    activeVar?.compareAtPrice && activeVar.compareAtPrice > activeVar.price
      ? Math.round(((activeVar.compareAtPrice - activeVar.price) / activeVar.compareAtPrice) * 100)
      : 0;

  return (
    <article className="group relative flex flex-col">
      {/* Taller 4:5 Frameless Studio Image with Hover Swap */}
      <Link
        href={`/product/${product.slug}`}
        className="studio-frame relative block aspect-[4/5] overflow-hidden rounded-2xl border transition-colors duration-300 group-hover:border-[var(--border-strong)]"
        style={{ borderColor: "var(--border)" }}
      >
        <img
          key={displayImg}
          src={displayImg}
          alt={`${product.title} ${activeVar?.label || ""}`}
          loading="lazy"
          decoding="async"
          className="animate-image-swap h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        {hoverImg && (
          <img
            src={hoverImg}
            alt={`${product.title} alternate view`}
            loading="lazy"
            decoding="async"
            className="pointer-events-none absolute inset-0 hidden h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 sm:block"
          />
        )}

        {/* Top-Left Scent Mood & Intensity Pill */}
        <span
          className="absolute left-2.5 top-2.5 max-w-[78%] truncate rounded-full border px-2.5 py-1 text-[10px] font-semibold tracking-wide"
          style={{
            background: "rgba(10, 10, 13, 0.84)",
            color: "#f7f4ee",
            borderColor: "rgba(255, 255, 255, 0.14)",
          }}
        >
          {totalStock <= 0 ? "Sold Out" : meta.mood}
        </span>

        {/* Bottom-Left Low Stock / Fast-Selling Signal */}
        {lowStock && (
          <span
            className="tabular-nums absolute bottom-2.5 left-2.5 rounded-md border px-2 py-0.5 text-[10px] font-semibold"
            style={{
              background: "rgba(10, 10, 13, 0.88)",
              color: "#fbbf24",
              borderColor: "rgba(251, 191, 36, 0.35)",
            }}
          >
            Only {activeVar.stock} left
          </span>
        )}
      </Link>

      {/* Wishlist Heart Button */}
      <button
        type="button"
        onClick={() => toggleWishlist(product.id, product.title)}
        aria-label={saved ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
        aria-pressed={saved}
        className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border transition-colors hover:border-[var(--gold)]"
        style={{
          background: "rgba(10, 10, 13, 0.78)",
          borderColor: saved ? "var(--gold)" : "rgba(255, 255, 255, 0.2)",
          color: saved ? "#dfc062" : "#f7f4ee",
        }}
      >
        <Heart className={`h-3.5 w-3.5 ${saved ? "fill-current" : ""}`} aria-hidden="true" />
      </button>

      {/* Clean High-Converting Card Meta */}
      <div className="flex flex-1 flex-col pt-3">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1 font-medium" style={{ color: "var(--text-muted)" }}>
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden="true" />
            <span className="tabular-nums font-semibold" style={{ color: "var(--text)" }}>
              {meta.rating}
            </span>
            <span className="tabular-nums">({meta.reviews})</span>
          </span>
          {discountPct > 0 && (
            <span
              className="tabular-nums rounded-full px-2 py-0.5 text-[10px] font-bold"
              style={{ background: "rgba(52, 211, 153, 0.14)", color: "#34d399" }}
            >
              SAVE {discountPct}%
            </span>
          )}
        </div>

        <div className="mt-1 flex items-baseline justify-between gap-2">
          <Link
            href={`/product/${product.slug}`}
            className="line-clamp-1 font-serif text-lg tracking-tight transition-opacity hover:opacity-80 sm:text-[19px]"
            style={{ color: "var(--text)" }}
          >
            {product.title}
          </Link>
          <div className="flex shrink-0 items-baseline gap-1.5">
            <span className="tabular-nums text-sm font-bold sm:text-base" style={{ color: "var(--gold)" }}>
              ₹{activeVar?.price ?? 0}
            </span>
            {activeVar?.compareAtPrice && activeVar.compareAtPrice > activeVar.price && (
              <span className="tabular-nums text-[11px] line-through" style={{ color: "var(--text-muted)" }}>
                ₹{activeVar.compareAtPrice}
              </span>
            )}
          </div>
        </div>

        <p className="mt-0.5 truncate text-[11.5px]" style={{ color: "var(--text-muted)" }}>
          {meta.notes}
        </p>

        {/* Single-Tap Size Selector (Swaps Bottle Image & Price) */}
        {sortedVars.length > 1 && (
          <div
            className="mt-2.5 grid grid-cols-3 gap-1.5"
            role="group"
            aria-label={`Bottle sizes for ${product.title}`}
          >
            {sortedVars.map((v, i) => {
              const active = i === selectedIdx;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedIdx(i)}
                  aria-pressed={active}
                  className="rounded-lg border py-1.5 text-[11px] font-semibold transition-colors"
                  style={{
                    borderColor: active ? "var(--gold)" : "var(--border)",
                    background: active ? "var(--gold-tint)" : "var(--bg-card)",
                    color: active ? "var(--gold)" : "var(--text-muted)",
                    opacity: v.stock <= 0 ? 0.45 : 1,
                  }}
                >
                  {v.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Instant Quick-Add CTA */}
        <button
          type="button"
          disabled={isOut}
          onClick={() => {
            if (!activeVar || isOut) return;
            addToCart({
              productId: product.id,
              slug: product.slug,
              title: product.title,
              variantId: activeVar.id,
              variantName: activeVar.label,
              price: activeVar.price,
              image: displayImg,
            });
          }}
          className="btn-gold mt-2.5 w-full rounded-xl py-2.5 text-[11px] font-bold tracking-[0.1em]"
        >
          {isOut ? "Sold Out" : `Quick Add · ₹${activeVar?.price ?? 0}`}
        </button>
      </div>
    </article>
  );
}
