"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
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

export function ProductCard({ product }: { product: StoreProduct }) {
  const { addToCart, wishlist, toggleWishlist } = useApp();
  const saved = wishlist.includes(product.id);
  const sortedVars = [...product.variants]
    .filter((v) => !/20\s*ml/i.test(v.label))
    .sort((a, b) => a.price - b.price);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const activeVar = sortedVars[selectedIdx] || sortedVars[0];
  const displayImg = getVariantImage(product.images, activeVar?.label || "");
  const totalStock = sortedVars.reduce((s, v) => s + v.stock, 0);
  const isOut = !activeVar || activeVar.stock <= 0;

  const discountPct =
    activeVar?.compareAtPrice && activeVar.compareAtPrice > activeVar.price
      ? Math.round(((activeVar.compareAtPrice - activeVar.price) / activeVar.compareAtPrice) * 100)
      : 0;

  return (
    <article className="lux-card lux-card-interactive group relative flex flex-col overflow-hidden rounded-xl">
      {/* Studio Gallery Image */}
      <Link
        href={`/product/${product.slug}`}
        className="studio-frame block aspect-[4/4.5] overflow-hidden"
      >
        <img
          key={displayImg}
          src={displayImg}
          alt={`${product.title} ${activeVar?.label || ""}`}
          loading="lazy"
          decoding="async"
          className="animate-image-swap h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />

        {totalStock <= 0 ? (
          <span
            className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide"
            style={{ background: "rgba(10, 9, 8, 0.86)", color: "#f5f0e6" }}
          >
            Sold out
          </span>
        ) : discountPct > 0 ? (
          <span
            className="tabular-nums absolute left-3 top-3 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wide"
            style={{
              background: "rgba(10, 9, 8, 0.82)",
              color: "#e6c767",
              borderColor: "rgba(212, 175, 55, 0.35)",
            }}
          >
            Save {discountPct}%
          </span>
        ) : null}
      </Link>

      {/* Wishlist Heart Button */}
      <button
        type="button"
        onClick={() => toggleWishlist(product.id, product.title)}
        aria-label={saved ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
        aria-pressed={saved}
        className="absolute right-2.5 top-2.5 z-10 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition-colors hover:border-[var(--gold)]"
        style={{
          background: "rgba(10, 9, 8, 0.72)",
          borderColor: saved ? "var(--gold)" : "rgba(255, 255, 255, 0.22)",
          color: saved ? "#e6c767" : "#f5f0e6",
        }}
      >
        <Heart className={`h-4 w-4 ${saved ? "fill-current" : ""}`} aria-hidden="true" />
      </button>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <span className="text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
          {product.category}
        </span>

        <Link
          href={`/product/${product.slug}`}
          className="mt-1 line-clamp-1 font-serif text-xl font-medium tracking-tight transition-opacity hover:opacity-80 sm:text-[22px]"
          style={{ color: "var(--text)" }}
        >
          {product.title}
        </Link>

        {/* Pill Size Selector */}
        {sortedVars.length > 1 && (
          <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label={`Bottle sizes for ${product.title}`}>
            {sortedVars.map((v, i) => {
              const active = i === selectedIdx;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedIdx(i)}
                  aria-pressed={active}
                  className="rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors"
                  style={{
                    borderColor: active ? "var(--gold)" : "var(--border)",
                    background: active ? "var(--gold-tint)" : "transparent",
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

        {/* Crisp Tabular Price Row */}
        <div className="mt-auto flex items-baseline gap-2 pt-4">
          <span className="tabular-nums text-base font-semibold" style={{ color: "var(--text)" }}>
            ₹{activeVar?.price ?? 0}
          </span>
          {activeVar?.compareAtPrice && activeVar.compareAtPrice > activeVar.price && (
            <span className="tabular-nums text-xs line-through" style={{ color: "var(--text-muted)" }}>
              ₹{activeVar.compareAtPrice}
            </span>
          )}
        </div>

        {/* Primary Action */}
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
          className="btn-gold mt-3.5 w-full py-2.5 text-[11px]"
        >
          {isOut ? "Sold Out" : "Add to Bag"}
        </button>
      </div>
    </article>
  );
}
