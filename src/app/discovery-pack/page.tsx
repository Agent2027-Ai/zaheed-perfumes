"use client";

import { useEffect, useState } from "react";
import { Check, Sparkles, ShoppingBag, X } from "lucide-react";
import { useApp } from "@/components/Providers";
import { getVariantImage } from "@/components/ProductCard";

interface PackOption {
  productId: string;
  slug: string;
  title: string;
  category: string;
  variantId: string;
  variantName: string;
  price: number;
  image: string;
  topNotes: string;
}

export default function DiscoveryPackPage() {
  const { addToCart, showToast } = useApp();
  const [options, setOptions] = useState<PackOption[]>([]);
  const [selected, setSelected] = useState<PackOption[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => {
        const list: PackOption[] = [];
        for (const p of d.products || []) {
          const v10 = (p.variants || []).find(
            (v: { label: string; stock: number }) => /10\s*ml/i.test(v.label) && v.stock > 0
          );
          if (v10) {
            list.push({
              productId: p.id,
              slug: p.slug,
              title: p.title,
              category: p.category,
              variantId: v10.id,
              variantName: v10.label,
              price: v10.price,
              image: getVariantImage(p.images || [], v10.label),
              topNotes: p.topNotes || "",
            });
          }
        }
        setOptions(list);
      })
      .finally(() => setLoading(false));
  }, []);

  function addSlot(opt: PackOption) {
    if (selected.length >= 3) {
      showToast("Your 3 × 10ml tray is full! Remove one to swap.");
      return;
    }
    setSelected((prev) => [...prev, opt]);
  }

  function removeSlot(idx: number) {
    setSelected((prev) => prev.filter((_, i) => i !== idx));
  }

  function handleAddPack() {
    if (selected.length < 3) return;
    selected.forEach((item) => {
      addToCart(
        {
          productId: item.productId,
          slug: item.slug,
          title: item.title,
          variantId: item.variantId,
          variantName: item.variantName,
          price: item.price,
          image: item.image,
        },
        1
      );
    });
    showToast("3 × 10ml Discovery Pack added — ₹48 bundle discount applied!");
    setSelected([]);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="text-center">
        <div
          className="mb-3 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em]"
          style={{ borderColor: "var(--border-strong)", color: "var(--gold)" }}
        >
          <Sparkles className="h-3.5 w-3.5" /> Save ₹48 Automatically
        </div>
        <h1 className="font-serif text-3xl sm:text-[43px] sm:leading-[1.12] gold-shimmer">
          Build Your Gift Hamper
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm" style={{ color: "var(--text-muted)" }}>
          Curate your own Gift Hamper of any 3 signature pocket sprays for just{" "}
          <strong style={{ color: "var(--gold)" }}>₹399</strong> (regularly ₹447).
        </p>
      </div>

      {/* 3-Slot Luxury Tray */}
      <div
        className="lux-card sticky top-[68px] z-30 my-8 rounded-2xl p-4 sm:p-6"
        style={{ borderColor: "var(--border-strong)" }}
      >
        <div className="flex flex-col items-center justify-between gap-4 lg:flex-row">
          <div className="grid w-full grid-cols-3 gap-3 lg:max-w-xl">
            {[0, 1, 2].map((slotIdx) => {
              const item = selected[slotIdx];
              return (
                <div
                  key={slotIdx}
                  className="relative flex items-center gap-2.5 rounded-xl border p-2.5"
                  style={{
                    borderColor: item ? "var(--gold)" : "var(--border)",
                    background: "var(--bg-elevated)",
                    borderStyle: item ? "solid" : "dashed",
                  }}
                >
                  {item ? (
                    <>
                      <img src={item.image} alt={item.title} className="h-11 w-11 rounded-md object-cover" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-serif text-sm font-semibold" style={{ color: "var(--gold)" }}>
                          {item.title}
                        </div>
                        <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                          10 ml
                        </div>
                      </div>
                      <button
                        onClick={() => removeSlot(slotIdx)}
                        className="absolute -right-1.5 -top-1.5 rounded-full bg-red-600 p-0.5 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </>
                  ) : (
                    <div className="w-full py-2 text-center text-[11px]" style={{ color: "var(--text-muted)" }}>
                      Slot {slotIdx + 1}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex w-full items-center justify-between gap-4 lg:w-auto">
            <div>
              <div className="text-[11px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                Bundle Price ({selected.length}/3)
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold" style={{ color: "var(--gold)" }}>
                  ₹399
                </span>
                <span className="text-xs line-through" style={{ color: "var(--text-muted)" }}>
                  ₹447
                </span>
              </div>
            </div>
            <button
              disabled={selected.length < 3}
              onClick={handleAddPack}
              className="btn-gold inline-flex items-center gap-2 rounded-lg px-6 py-3.5 text-xs"
            >
              <ShoppingBag className="h-4 w-4" />
              {selected.length < 3 ? `Pick ${3 - selected.length} More` : "Add Gift Hamper ₹399"}
            </button>
          </div>
        </div>
      </div>

      {/* Selectable 10ml Bottles */}
      {loading ? (
        <div className="py-16 text-center text-sm" style={{ color: "var(--gold)" }}>
          Loading 10ml collection...
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {options.map((opt) => {
            const countInTray = selected.filter((s) => s.productId === opt.productId).length;
            return (
              <div key={opt.productId} className="lux-card flex flex-col overflow-hidden rounded-2xl">
                <div className="relative aspect-[4/4.2]" style={{ background: "var(--bg-elevated)" }}>
                  <img src={opt.image} alt={opt.title} className="h-full w-full object-cover" />
                  {countInTray > 0 && (
                    <span
                      className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold"
                      style={{ background: "var(--gold-gradient)", color: "var(--btn-text)" }}
                    >
                      <Check className="h-3 w-3" /> In Pack ({countInTray})
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-3.5">
                  <div className="text-[10px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                    {opt.category} • 10 ml
                  </div>
                  <div className="font-serif text-lg font-semibold" style={{ color: "var(--gold)" }}>
                    {opt.title}
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {opt.topNotes}
                  </p>
                  <button
                    onClick={() => addSlot(opt)}
                    className="btn-outline-gold mt-auto w-full rounded-lg py-2 text-[11px] mt-3"
                  >
                    + Add to Pack
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
