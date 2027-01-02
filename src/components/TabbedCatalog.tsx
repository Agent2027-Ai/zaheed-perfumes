"use client";

import { useState } from "react";
import Link from "next/link";
import { ProductCard, StoreProduct } from "./ProductCard";

const VIBE_FILTERS = [
  { id: "ALL", label: "All Scents" },
  { id: "OUDH", label: "Oudh Icons" },
  { id: "NIGHT", label: "Date Night & Party" },
  { id: "TRIAL", label: "₹149 Trials (10ml)" },
  { id: "DAILY", label: "Office & Daily" },
  { id: "GIFT", label: "Gift Hamper" },
] as const;

export function TabbedCatalog({ products }: { products: StoreProduct[] }) {
  const [activeTab, setActiveTab] = useState<"BEST" | "For Him" | "For Her" | "Gift Set" | "ALL">("BEST");
  const [activeVibe, setActiveVibe] = useState<(typeof VIBE_FILTERS)[number]["id"]>("ALL");

  const tabs: { id: typeof activeTab; label: string }[] = [
    { id: "BEST", label: "Best Sellers" },
    { id: "For Him", label: "For Him" },
    { id: "For Her", label: "For Her" },
    { id: "Gift Set", label: "Gift Sets" },
    { id: "ALL", label: `All (${products.length})` },
  ];

  const baseList =
    activeTab === "BEST"
      ? products.slice(0, 8)
      : activeTab === "ALL"
      ? products
      : products.filter((p) => p.category === activeTab);

  const list =
    activeVibe === "ALL"
      ? baseList
      : products.filter((p) => {
          const text = `${p.title} ${p.shortDescription} ${p.category}`.toLowerCase();
          if (activeVibe === "OUDH") return /oud|agarwood/.test(text);
          if (activeVibe === "NIGHT") return /oud|seduction|baddie|rizz|wanted|night|date|caramel|honey/.test(text);
          if (activeVibe === "TRIAL") return p.variants.some((v) => /10\s*ml/i.test(v.label) && v.stock > 0);
          if (activeVibe === "DAILY") return /aqua|velvet|peach|fresh|everyday|citrus/.test(text);
          if (activeVibe === "GIFT") return p.category === "Gift Set" || /gift/.test(text);
          return true;
        });

  return (
    <div>
      <div
        className="mb-4 flex flex-col items-center justify-between gap-4 border-b pb-3 sm:flex-row"
        style={{ borderColor: "var(--border)" }}
      >
        <div role="tablist" aria-label="Fragrance categories" className="flex flex-wrap justify-center gap-6 sm:justify-start">
          {tabs.map((t) => {
            const active = activeTab === t.id && activeVibe === "ALL";
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveTab(t.id);
                  setActiveVibe("ALL");
                }}
                className="tabular-nums border-b-2 pb-2 text-xs font-semibold tracking-[0.06em] transition-colors hover:opacity-90"
                style={{
                  borderColor: active ? "var(--gold)" : "transparent",
                  color: active ? "var(--gold)" : "var(--text-muted)",
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-5 text-xs font-medium">
          <Link href="/compare" className="underline transition-opacity hover:opacity-80" style={{ color: "var(--text-muted)" }}>
            Compare 2 Scents
          </Link>
          <Link href="/shop" className="underline transition-opacity hover:opacity-80" style={{ color: "var(--gold)" }}>
            View Full Vault
          </Link>
        </div>
      </div>

      {/* Shop by Vibe / Occasion Quick Filters */}
      <div className="mb-7 flex items-center gap-2 overflow-x-auto pb-1" role="group" aria-label="Shop by vibe or occasion">
        {VIBE_FILTERS.map((vibe) => {
          const active = activeVibe === vibe.id;
          return (
            <button
              key={vibe.id}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveVibe(vibe.id)}
              className="shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors"
              style={{
                borderColor: active ? "var(--gold)" : "var(--border)",
                background: active ? "var(--btn-bg)" : "var(--bg-card)",
                color: active ? "var(--btn-text)" : "var(--text-muted)",
              }}
            >
              {vibe.label}
            </button>
          );
        })}
      </div>

      {list.length === 0 ? (
        <div className="lux-card py-14 text-center">
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            No fragrances match this vibe filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveVibe("ALL");
              setActiveTab("ALL");
            }}
            className="btn-outline-gold mt-4 px-5 py-2 text-xs"
          >
            Show All Fragrances
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-x-6 sm:gap-y-9 lg:grid-cols-4">
          {list.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
