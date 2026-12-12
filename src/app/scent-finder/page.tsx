"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { useApp } from "@/components/Providers";
import { StoreProduct, getVariantImage } from "@/components/ProductCard";

interface QuizProduct extends StoreProduct {
  topNotes: string;
  heartNotes: string;
  baseNotes: string;
}

export default function ScentFinderPage() {
  const { addToCart } = useApp();
  const [products, setProducts] = useState<QuizProduct[]>([]);
  const [step, setStep] = useState(0);
  const [gender, setGender] = useState<"For Him" | "For Her" | "ANY">("ANY");
  const [occasion, setOccasion] = useState<"daily" | "date" | "party" | "royal">("date");
  const [vibe, setVibe] = useState<"oudh" | "sweet" | "fresh" | "floral">("oudh");

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []));
  }, []);

  function getMatches(): QuizProduct[] {
    const scored = products
      .filter((p) => p.category !== "Gift Set")
      .map((p) => {
        let score = 0;
        const text = `${p.title} ${p.shortDescription} ${p.topNotes} ${p.heartNotes} ${p.baseNotes}`.toLowerCase();
        if (gender === "ANY" || p.category === gender) score += 4;
        if (vibe === "oudh" && /oud|agarwood|saffron|wood|amber/.test(text)) score += 5;
        if (vibe === "sweet" && /caramel|vanilla|chocolate|honey|peach|rum/.test(text)) score += 5;
        if (vibe === "fresh" && /aqua|marine|bergamot|apple|mint|orange|fresh/.test(text)) score += 5;
        if (vibe === "floral" && /rose|jasmine|blossom|peach|amaryllis/.test(text)) score += 5;

        if (occasion === "daily" && /everyday|fresh|aqua|velvet|purple/.test(text)) score += 3;
        if (occasion === "date" && /vanilla|amber|caramel|rose|peach|rizz|baddie/.test(text)) score += 3;
        if (occasion === "party" && /night|flare|honey|tobacco|rum|baddie|rizz/.test(text)) score += 3;
        if (occasion === "royal" && /oud|royal|saffron|agarwood|wanted/.test(text)) score += 3;
        return { p, score };
      })
      .sort((a, b) => b.score - a.score);

    return scored.slice(0, 2).map((x) => x.p);
  }

  const matches = step === 3 ? getMatches() : [];

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <div className="text-center">
        <span
          className="text-[10px] font-medium uppercase tracking-[0.28em]"
          style={{ color: "var(--gold)" }}
        >
          Fragrance Consultation
        </span>
        <h1 className="mt-2 font-serif text-4xl font-light sm:text-5xl" style={{ color: "var(--text)" }}>
          Find Your Signature Scent
        </h1>
        <p className="mt-3 text-sm" style={{ color: "var(--text-muted)" }}>
          Answer three brief questions for a tailored recommendation from our collection.
        </p>
      </div>

      {/* Minimal Hairline Progress */}
      <div className="my-10 flex items-center gap-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-[2px] flex-1 transition-all"
            style={{ background: step >= i ? "var(--text)" : "var(--border)" }}
          />
        ))}
      </div>

      {step === 0 && (
        <div className="lux-card p-8 sm:p-10">
          <div className="text-[10px] uppercase tracking-[0.22em]" style={{ color: "var(--text-muted)" }}>
            Step 01 / 03
          </div>
          <h2 className="mt-1 font-serif text-3xl font-normal" style={{ color: "var(--text)" }}>
            Who are you selecting for?
          </h2>
          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { id: "For Him", title: "For Him", sub: "Structured, woody & bold" },
              { id: "For Her", title: "For Her", sub: "Floral, warm & luminous" },
              { id: "ANY", title: "All Scents", sub: "Explore without boundaries" },
            ].map((o) => (
              <button
                key={o.id}
                onClick={() => {
                  setGender(o.id as typeof gender);
                  setStep(1);
                }}
                className="border p-6 text-left transition-colors hover:border-[var(--text)]"
                style={{ borderColor: "var(--border)", background: "var(--bg)" }}
              >
                <div className="font-serif text-2xl font-normal" style={{ color: "var(--text)" }}>
                  {o.title}
                </div>
                <div className="mt-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
                  {o.sub}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="lux-card p-8 sm:p-10">
          <div className="text-[10px] uppercase tracking-[0.22em]" style={{ color: "var(--text-muted)" }}>
            Step 02 / 03
          </div>
          <h2 className="mt-1 font-serif text-3xl font-normal" style={{ color: "var(--text)" }}>
            When will you wear it most?
          </h2>
          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              { id: "daily", title: "Daily & Office", sub: "Clean, composed & versatile" },
              { id: "date", title: "Evening & Dinners", sub: "Warm, intimate & memorable" },
              { id: "party", title: "Late Night & Events", sub: "Expressive with strong trail" },
              { id: "royal", title: "Weddings & Festive", sub: "Rich Arabian oudh & spices" },
            ].map((o) => (
              <button
                key={o.id}
                onClick={() => {
                  setOccasion(o.id as typeof occasion);
                  setStep(2);
                }}
                className="border p-6 text-left transition-colors hover:border-[var(--text)]"
                style={{ borderColor: "var(--border)", background: "var(--bg)" }}
              >
                <div className="font-serif text-2xl font-normal" style={{ color: "var(--text)" }}>
                  {o.title}
                </div>
                <div className="mt-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
                  {o.sub}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="lux-card p-8 sm:p-10">
          <div className="text-[10px] uppercase tracking-[0.22em]" style={{ color: "var(--text-muted)" }}>
            Step 03 / 03
          </div>
          <h2 className="mt-1 font-serif text-3xl font-normal" style={{ color: "var(--text)" }}>
            Which olfactive family draws you in?
          </h2>
          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              { id: "oudh", title: "Woody & Oudh", sub: "Agarwood, saffron, amber & cedar" },
              { id: "sweet", title: "Warm Gourmand", sub: "Caramel, vanilla, honey & cacao" },
              { id: "fresh", title: "Crisp & Aquatic", sub: "Bergamot, marine accord & apple" },
              { id: "floral", title: "Floral & Velvet Fruit", sub: "Rose, jasmine, vine peach & musk" },
            ].map((o) => (
              <button
                key={o.id}
                onClick={() => {
                  setVibe(o.id as typeof vibe);
                  setStep(3);
                }}
                className="border p-6 text-left transition-colors hover:border-[var(--text)]"
                style={{ borderColor: "var(--border)", background: "var(--bg)" }}
              >
                <div className="font-serif text-2xl font-normal" style={{ color: "var(--text)" }}>
                  {o.title}
                </div>
                <div className="mt-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
                  {o.sub}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-8">
          <div className="flex items-end justify-between border-b pb-4" style={{ borderColor: "var(--border)" }}>
            <div>
              <span className="text-[10px] uppercase tracking-[0.22em]" style={{ color: "var(--gold)" }}>
                Curated For You
              </span>
              <h2 className="font-serif text-3xl font-normal" style={{ color: "var(--text)" }}>
                Your Recommended Pairings
              </h2>
            </div>
            <button
              onClick={() => setStep(0)}
              className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] underline underline-offset-4"
              style={{ color: "var(--text-muted)" }}
            >
              <RotateCcw className="h-3.5 w-3.5" /> Start Over
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {matches.map((m, idx) => {
              const sorted = [...m.variants].filter((v) => !/20\s*ml/i.test(v.label)).sort((a, b) => a.price - b.price);
              const v10 = sorted[0];
              const v50 = sorted[sorted.length - 1];
              return (
                <div key={m.id} className="lux-card overflow-hidden">
                  <div className="relative aspect-[4/3.8] bg-white">
                    <img src={m.images[0]} alt={m.title} className="h-full w-full object-cover" />
                    <span
                      className="absolute left-3 top-3 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.18em]"
                      style={{ background: "var(--bg)", color: "var(--gold)", border: "1px solid var(--border)" }}
                    >
                      {idx === 0 ? "Primary Match" : "Second Match"}
                    </span>
                  </div>
                  <div className="p-6">
                    <Link
                      href={`/product/${m.slug}`}
                      className="font-serif text-2xl font-normal hover:opacity-75"
                      style={{ color: "var(--text)" }}
                    >
                      {m.title}
                    </Link>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                      {m.shortDescription}
                    </p>
                    <div className="mt-5 flex gap-2.5">
                      {v10 && (
                        <button
                          onClick={() =>
                            addToCart({
                              productId: m.id,
                              slug: m.slug,
                              title: m.title,
                              variantId: v10.id,
                              variantName: v10.label,
                              price: v10.price,
                              image: getVariantImage(m.images, v10.label),
                            })
                          }
                          className="btn-outline-gold flex-1 py-2.5 text-[10px]"
                        >
                          {v10.label} • ₹{v10.price}
                        </button>
                      )}
                      {v50 && v50.id !== v10?.id && (
                        <button
                          onClick={() =>
                            addToCart({
                              productId: m.id,
                              slug: m.slug,
                              title: m.title,
                              variantId: v50.id,
                              variantName: v50.label,
                              price: v50.price,
                              image: getVariantImage(m.images, v50.label),
                            })
                          }
                          className="btn-gold flex-1 py-2.5 text-[10px]"
                        >
                          {v50.label} • ₹{v50.price}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
