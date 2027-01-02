"use client";

import { useState } from "react";
import { Check, Gift } from "lucide-react";
import { useApp } from "./Providers";
import { StoreProduct } from "./ProductCard";
import { getVariantImage } from "@/lib/format";

export function HomeHamperBuilder({ products }: { products: StoreProduct[] }) {
  const { addToCart, showToast } = useApp();

  // Pick products that have an in-stock 10ml variant
  const trialProducts = products
    .map((p) => {
      const v10 = p.variants.find((v) => /10\s*ml/i.test(v.label) && v.stock > 0);
      return v10 ? { product: p, variant: v10 } : null;
    })
    .filter((x): x is { product: StoreProduct; variant: StoreProduct["variants"][number] } => Boolean(x))
    .slice(0, 6);

  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    trialProducts[0] ? [trialProducts[0].product.id] : []
  );

  if (trialProducts.length < 3) return null;

  const togglePick = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        showToast("3 scents selected! Tap the button below to claim ₹399 Gift Hamper.");
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleClaim = () => {
    if (selectedIds.length < 3) {
      showToast(`Pick ${3 - selectedIds.length} more 10ml scent(s) to unlock ₹399!`);
      return;
    }
    for (const id of selectedIds) {
      const item = trialProducts.find((t) => t.product.id === id);
      if (!item) continue;
      addToCart({
        productId: item.product.id,
        slug: item.product.slug,
        title: item.product.title,
        variantId: item.variant.id,
        variantName: item.variant.label,
        price: item.variant.price,
        image: getVariantImage(item.product.images, item.variant.label),
      });
    }
    showToast("3×10ml Gift Hamper added — ₹399 bundle applied in your bag!");
  };

  const remaining = 3 - selectedIds.length;

  return (
    <section
      className="mt-12 rounded-2xl border p-5 sm:p-7"
      style={{
        borderColor: "var(--border-strong)",
        background: "linear-gradient(135deg, var(--gold-tint) 0%, var(--bg-card) 65%)",
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: "var(--gold)" }}>
            <Gift className="h-3.5 w-3.5" aria-hidden="true" />
            First-Time Buyer Favorite · Save ₹48+
          </div>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl" style={{ color: "var(--text)" }}>
            Build Your 3×10ml Gift Hamper — ₹399
          </h2>
          <p className="mt-1 text-xs sm:text-sm" style={{ color: "var(--text-muted)" }}>
            Try any 3 signature 10ml sprays before committing to a full bottle.
          </p>
        </div>
        <div
          className="tabular-nums rounded-full border px-3.5 py-1.5 text-xs font-bold"
          style={{ borderColor: "var(--border-strong)", color: "var(--gold)", background: "var(--bg-elevated)" }}
        >
          {selectedIds.length} / 3 Selected
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {trialProducts.map(({ product, variant }) => {
          const picked = selectedIds.includes(product.id);
          const img = getVariantImage(product.images, variant.label);
          return (
            <button
              key={product.id}
              type="button"
              onClick={() => togglePick(product.id)}
              aria-pressed={picked}
              className="flex flex-col items-center rounded-xl border p-3 text-center transition-all"
              style={{
                borderColor: picked ? "var(--gold)" : "var(--border)",
                background: picked ? "var(--gold-tint)" : "var(--bg-elevated)",
              }}
            >
              <div className="relative h-14 w-14 overflow-hidden rounded-lg border" style={{ borderColor: "var(--border)" }}>
                <img src={img} alt={product.title} loading="lazy" className="h-full w-full object-cover" />
                {picked && (
                  <span
                    className="absolute inset-0 flex items-center justify-center bg-black/55"
                    style={{ color: "var(--gold)" }}
                  >
                    <Check className="h-5 w-5" />
                  </span>
                )}
              </div>
              <span className="mt-2 line-clamp-1 text-xs font-semibold" style={{ color: "var(--text)" }}>
                {product.title}
              </span>
              <span className="mt-0.5 text-[10.5px] font-medium" style={{ color: picked ? "var(--gold)" : "var(--text-muted)" }}>
                {picked ? "Selected" : "+ Tap to add"}
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleClaim}
        className="btn-gold mt-5 w-full rounded-xl py-3 text-xs font-bold tracking-[0.1em]"
      >
        {remaining === 0
          ? "Add 3×10ml Gift Hamper to Bag — ₹399"
          : `Select ${remaining} More Scent${remaining > 1 ? "s" : ""} to Unlock ₹399 Gift Hamper`}
      </button>
    </section>
  );
}
