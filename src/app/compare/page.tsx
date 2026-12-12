"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, Scale } from "lucide-react";
import { useApp } from "@/components/Providers";
import { getVariantImage } from "@/lib/format";

interface CompareProd {
  id: string;
  slug: string;
  title: string;
  category: string;
  topNotes: string;
  heartNotes: string;
  baseNotes: string;
  longevity: string;
  concentration: string;
  images: string[];
  variants: { id: string; label: string; price: number; stock: number }[];
}

export default function ComparePage() {
  const { addToCart } = useApp();
  const [products, setProducts] = useState<CompareProd[]>([]);
  const [leftId, setLeftId] = useState("");
  const [rightId, setRightId] = useState("");

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => {
        const list: CompareProd[] = (d.products || []).filter((p: CompareProd) => p.category !== "Gift Set");
        setProducts(list);
        if (list.length >= 2) {
          setLeftId(list[0].id);
          setRightId(list[1].id);
        }
      });
  }, []);

  const left = products.find((p) => p.id === leftId) || products[0];
  const right = products.find((p) => p.id === rightId) || products[1];

  const rows: { label: string; get: (p: CompareProd) => string }[] = [
    { label: "Collection", get: (p) => p.category },
    { label: "Concentration", get: (p) => p.concentration },
    { label: "Longevity", get: (p) => p.longevity },
    { label: "Top Notes", get: (p) => p.topNotes || "Signature Arabian opening" },
    { label: "Heart Notes", get: (p) => p.heartNotes || "Warm spiced floral core" },
    { label: "Base Notes", get: (p) => p.baseNotes || "Velvety amber & musk trail" },
    {
      label: "Sizes & Price",
      get: (p) =>
        p.variants
          .filter((v) => !/20\s*ml/i.test(v.label))
          .map((v) => `${v.label}: ₹${v.price}`)
          .join(" • "),
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.24em]" style={{ color: "var(--gold)" }}>
          <Scale className="h-3.5 w-3.5" /> Side by Side Comparison
        </span>
        <h1 className="mt-2 font-serif text-4xl sm:text-[43px] gold-text">Compare Two Fragrances</h1>
        <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
          Deciding between two bottles? Compare their notes, longevity, and pricing side by side.
        </p>
      </div>

      {/* Selectors */}
      <div className="mt-8 grid grid-cols-2 gap-4">
        <select
          value={leftId}
          onChange={(e) => setLeftId(e.target.value)}
          className="lux-input w-full px-3.5 py-2.5 text-sm font-semibold"
          style={{ color: "var(--gold)" }}
        >
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title} ({p.category})
            </option>
          ))}
        </select>

        <select
          value={rightId}
          onChange={(e) => setRightId(e.target.value)}
          className="lux-input w-full px-3.5 py-2.5 text-sm font-semibold"
          style={{ color: "var(--gold)" }}
        >
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title} ({p.category})
            </option>
          ))}
        </select>
      </div>

      {left && right && (
        <div className="lux-card mt-6 overflow-hidden">
          <div className="grid grid-cols-2 border-b" style={{ borderColor: "var(--border)" }}>
            {[left, right].map((prod, idx) => {
              const v50 = prod.variants[prod.variants.length - 1];
              return (
                <div
                  key={`${prod.id}-${idx}`}
                  className={`p-5 text-center ${idx === 0 ? "border-r" : ""}`}
                  style={{ borderColor: "var(--border)" }}
                >
                  <Link href={`/product/${prod.slug}`}>
                    <img
                      src={prod.images[0] || "/images/zaheed/brand-rbwei5.webp"}
                      alt={prod.title}
                      className="mx-auto aspect-square w-36 rounded object-cover sm:w-48"
                    />
                    <h2 className="mt-3 font-serif text-2xl" style={{ color: "var(--gold)" }}>
                      {prod.title}
                    </h2>
                  </Link>
                  {v50 && (
                    <button
                      onClick={() =>
                        addToCart({
                          productId: prod.id,
                          slug: prod.slug,
                          title: prod.title,
                          variantId: v50.id,
                          variantName: v50.label,
                          price: v50.price,
                          image: getVariantImage(prod.images, v50.label),
                        })
                      }
                      className="btn-gold mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-[10px]"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" /> Add {v50.label} • ₹{v50.price}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="divide-y" style={{ borderColor: "var(--border)" }}>
            {rows.map((r) => (
              <div key={r.label} className="grid grid-cols-1 sm:grid-cols-[150px_1fr_1fr]">
                <div
                  className="px-4 py-3 text-[10px] font-bold uppercase tracking-[0.18em]"
                  style={{ background: "var(--bg-elevated)", color: "var(--gold)" }}
                >
                  {r.label}
                </div>
                <div className="border-t px-4 py-3 text-xs leading-relaxed sm:border-l sm:border-t-0" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
                  {r.get(left)}
                </div>
                <div className="border-t px-4 py-3 text-xs leading-relaxed sm:border-l sm:border-t-0" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
                  {r.get(right)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
