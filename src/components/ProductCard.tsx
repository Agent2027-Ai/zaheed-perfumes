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
    <div className="lux-card lux-card-interactive group relative flex flex-col overflow-hidden">
      {/* Studio Gallery Image */}
      <Link
        href={`/product/${product.slug}`}
        className="relative block aspect-[4/4.4] overflow-hidden bg-white"
      >
        <img
          key={displayImg}
          src={displayImg}
          alt={`${product.title} ${activeVar?.label || ""}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />

        {totalStock <= 0 ? (
          <span className="absolute left-3 top-3 bg-neutral-900 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.18em] text-white">
            Sold Out
          </span>
        ) : discountPct > 0 ? (
          <span
            className="absolute left-3 top-3 px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.16em]"
            style={{ background: "var(--bg)", color: "var(--gold)", border: "1px solid var(--border)" }}
          >
            Save {discountPct}%
          </span>
        ) : null}
      </Link>

      {/* Wishlist Heart Button */}
      <button
        type="button"
        onClick={() => toggleWishlist(product.id, product.title)}
        aria-label={saved ? "Remove from Wishlist" : "Save to Wishlist"}
        className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition-transform hover:scale-110"
        style={{
          background: "rgba(8,8,10,0.72)",
          borderColor: saved ? "var(--gold)" : "rgba(255,255,255,0.22)",
          color: saved ? "var(--gold)" : "#ffffff",
        }}
      >
        <Heart className={`h-3.5 w-3.5 ${saved ? "fill-current" : ""}`} />
      </button>

      {/* Quiet Editorial Card Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <span
          className="text-[10px] font-medium uppercase tracking-[0.2em]"
          style={{ color: "var(--text-muted)" }}
        >
          {product.category}
        </span>

        <Link
          href={`/product/${product.slug}`}
          className="mt-1 line-clamp-1 font-serif text-xl font-normal tracking-normal hover:opacity-75 sm:text-2xl"
          style={{ color: "var(--text)" }}
        >
          {product.title}
        </Link>

        {/* Minimal Architectural Size Selector */}
        {sortedVars.length > 1 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {sortedVars.map((v, i) => {
              const active = i === selectedIdx;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedIdx(i)}
                  className="border px-2.5 py-1 text-[10px] font-medium tracking-wider transition-colors"
                  style={{
                    borderColor: active ? "var(--text)" : "var(--border)",
                    background: active ? "var(--text)" : "transparent",
                    color: active ? "var(--bg)" : "var(--text-muted)",
                    opacity: v.stock <= 0 ? 0.4 : 1,
                  }}
                >
                  {v.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Crisp Price Row */}
        <div className="mt-auto flex items-baseline gap-2 pt-4">
          <span className="text-sm font-semibold sm:text-base" style={{ color: "var(--text)" }}>
            ₹{activeVar?.price ?? 0}
          </span>
          {activeVar?.compareAtPrice && activeVar.compareAtPrice > activeVar.price && (
            <span className="text-xs line-through" style={{ color: "var(--text-muted)" }}>
              ₹{activeVar.compareAtPrice}
            </span>
          )}
        </div>

        {/* Flat Matte Add to Bag */}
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
          className="btn-gold mt-3.5 w-full py-2.5 text-[10px] sm:text-[11px]"
        >
          {isOut ? "Sold Out" : "Add to Bag"}
        </button>
      </div>
    </div>
  );
}
