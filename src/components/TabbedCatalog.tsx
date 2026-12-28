"use client";

import { useState } from "react";
import Link from "next/link";
import { ProductCard, StoreProduct } from "./ProductCard";

const NOTE_CHIPS = [
  { id: "ALL", label: "All Notes" },
  { id: "oud", label: "Oudh" },
  { id: "vanilla", label: "Vanilla" },
  { id: "caramel", label: "Caramel" },
  { id: "rose", label: "Rose" },
  { id: "aqua", label: "Aquatic" },
  { id: "peach", label: "Peach" },
  { id: "saffron", label: "Saffron" },
];

export function TabbedCatalog({ products }: { products: StoreProduct[] }) {
  const [activeTab, setActiveTab] = useState<"BEST" | "For Him" | "For Her" | "Gift Set" | "ALL">("BEST");
  const [activeNote, setActiveNote] = useState("ALL");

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
    activeNote === "ALL"
      ? baseList
      : products.filter((p) => `${p.title} ${p.shortDescription}`.toLowerCase().includes(activeNote));

  return (
    <div>
      <div
        className="mb-5 flex flex-col items-center justify-between gap-4 border-b pb-3 sm:flex-row"
        style={{ borderColor: "var(--border)" }}
      >
        <div role="tablist" aria-label="Fragrance categories" className="flex flex-wrap justify-center gap-6 sm:justify-start">
          {tabs.map((t) => {
            const active = activeTab === t.id && activeNote === "ALL";
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveTab(t.id);
                  setActiveNote("ALL");
                }}
                className="tabular-nums border-b-2 pb-2 text-xs font-medium tracking-[0.06em] transition-colors hover:opacity-90"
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

      {/* Note Filter Pills */}
      <div className="mb-8 flex items-center gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by scent note">
        {NOTE_CHIPS.map((chip) => {
          const active = activeNote === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveNote(chip.id)}
              className="shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors"
              style={{
                borderColor: active ? "var(--gold)" : "var(--border)",
                background: active ? "var(--gold-tint)" : "var(--bg-card)",
                color: active ? "var(--gold)" : "var(--text-muted)",
              }}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      {list.length === 0 ? (
        <div className="lux-card py-14 text-center">
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            No fragrances match this note filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveNote("ALL");
              setActiveTab("ALL");
            }}
            className="btn-outline-gold mt-4 px-5 py-2 text-xs"
          >
            Show All Fragrances
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {list.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
