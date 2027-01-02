"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, MapPin, Bell, Layers, Star, Sparkles, Gift } from "lucide-react";
import { useApp } from "./Providers";
import { FragranceNotesPyramid } from "./FragranceNotesPyramid";
import { getVariantImage } from "./ProductCard";

export interface FullProduct {
  id: string;
  slug: string;
  title: string;
  category: string;
  shortDescription: string;
  description: string;
  topNotes: string;
  heartNotes: string;
  baseNotes: string;
  longevity: string;
  concentration: string;
  images: string[];
  variants: { id: string; label: string; price: number; compareAtPrice: number | null; stock: number }[];
}

export interface LayeringPartner {
  id: string;
  slug: string;
  title: string;
  category: string;
  images: string[];
  variants: { id: string; label: string; price: number; stock: number }[];
}

export interface PublicReview {
  id: string;
  customerName: string;
  city: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export function ProductDetailClient({
  product,
  layeringPartner,
  initialReviews = [],
}: {
  product: FullProduct;
  layeringPartner?: LayeringPartner | null;
  initialReviews?: PublicReview[];
}) {
  const router = useRouter();
  const { addToCart, setCartOpen, showToast } = useApp();
  const images = product.images.length > 0 ? product.images : ["/images/zaheed/brand-rbwei5.webp"];

  const validVariants = product.variants.filter((v) => !/20\s*ml/i.test(v.label));
  const defaultIdx = Math.max(0, validVariants.findLastIndex((v) => v.stock > 0));
  const [selectedIdx, setSelectedIdx] = useState(defaultIdx);

  const activeVar = validVariants[selectedIdx] || validVariants[0];
  const [activeImg, setActiveImg] = useState(getVariantImage(images, activeVar?.label || ""));
  const isOut = !activeVar || activeVar.stock <= 0;

  // Pincode Delivery Estimator
  const [pincode, setPincode] = useState("");
  const [deliveryMsg, setDeliveryMsg] = useState<string | null>(null);

  // Restock Alert (when sold out)
  const [alertContact, setAlertContact] = useState("");
  const [alertSaved, setAlertSaved] = useState(false);

  // Customer Review Form
  const [revName, setRevName] = useState("");
  const [revCity, setRevCity] = useState("Mumbai");
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");
  const [revSubmitted, setRevSubmitted] = useState(false);

  function handleSelectSize(idx: number) {
    setSelectedIdx(idx);
    const chosen = validVariants[idx];
    if (chosen) {
      setActiveImg(getVariantImage(images, chosen.label));
    }
    setAlertSaved(false);
  }

  function checkPincode() {
    const clean = pincode.trim();
    if (!/^\d{6}$/.test(clean)) {
      setDeliveryMsg("Please enter a valid 6-digit Indian pincode.");
      return;
    }
    if (clean.startsWith("400") || clean.startsWith("401")) {
      setDeliveryMsg(`Express Mumbai Delivery to ${clean}: Arrives in 1–2 business days (Prepaid Priority).`);
    } else if (clean.startsWith("41") || clean.startsWith("11") || clean.startsWith("56") || clean.startsWith("50")) {
      setDeliveryMsg(`Metro Air Dispatch to ${clean}: Arrives in 2–4 business days.`);
    } else {
      setDeliveryMsg(`Insured Pan-India Delivery to ${clean}: Arrives in 3–5 business days.`);
    }
  }

  async function handleRestockAlert(e: React.FormEvent) {
    e.preventDefault();
    if (!alertContact.trim() || !activeVar) return;
    const res = await fetch("/api/restock-alert", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: product.id,
        variantName: activeVar.label,
        contact: alertContact.trim(),
      }),
    });
    if (res.ok) {
      setAlertSaved(true);
      setAlertContact("");
      showToast("Restock alert saved! We'll message you first.");
    }
  }

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: product.id,
        customerName: revName,
        city: revCity,
        rating: revRating,
        comment: revComment,
      }),
    });
    if (res.ok) {
      setRevSubmitted(true);
      setRevName("");
      setRevComment("");
      showToast("Review submitted! It will appear once approved by Admin.");
    }
  }

  // Derive realistic performance meter values from scent profile
  const textLower = `${product.title} ${product.description} ${product.baseNotes}`.toLowerCase();
  const longevityPct = /nuclear|beast|oud|ambergris|vanilla/.test(textLower) ? 92 : 84;
  const projectionPct = /loud|command|nuclear|oud|honey|caramel/.test(textLower) ? 88 : 78;
  const bestTime = /aqua|fresh|orange|summer/.test(textLower)
    ? "Daytime • Spring & Summer"
    : /velvet|everyday|365/.test(textLower)
    ? "All-Day • 365-Day Signature"
    : "Evening & Night • Fall / Winter";

  const partnerVar = layeringPartner?.variants.find((v) => v.stock > 0) || layeringPartner?.variants[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest"
        style={{ color: "var(--gold)" }}
      >
        <ArrowLeft className="h-4 w-4" /> Back to Collection
      </Link>

      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="lg:col-span-6">
          <div className="studio-frame overflow-hidden rounded-2xl border" style={{ borderColor: "var(--border)" }}>
            <img src={activeImg} alt={product.title} fetchPriority="high" decoding="async" className="aspect-square w-full object-cover" />
          </div>
          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {images.map((src, i) => (
                <button
                  key={`${src}-${i}`}
                  onClick={() => setActiveImg(src)}
                  className="overflow-hidden rounded-lg border-2 transition-opacity"
                  style={{
                    borderColor: activeImg === src ? "var(--gold)" : "var(--border)",
                    opacity: activeImg === src ? 1 : 0.7,
                  }}
                >
                  <img src={src} alt={`${product.title} view ${i + 1}`} loading="lazy" decoding="async" className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Arabian Scent Layering Recommendation */}
          {layeringPartner && partnerVar && (
            <div
              className="lux-card mt-6 rounded-2xl p-5"
              style={{ borderColor: "var(--border-strong)" }}
            >
              <div className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: "var(--gold)" }}>
                <Layers className="h-4 w-4" /> Arabian Scent Layering — Pairs Beautifully With
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <img
                  src={layeringPartner.images[0] || "/images/zaheed/brand-tkb6k.webp"}
                  alt={layeringPartner.title}
                  className="h-16 w-16 rounded-xl border object-cover"
                  style={{ borderColor: "var(--border)" }}
                />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/product/${layeringPartner.slug}`}
                    className="font-serif text-xl font-semibold hover:underline"
                    style={{ color: "var(--gold)" }}
                  >
                    {layeringPartner.title}
                  </Link>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    Layer over {product.title} for a richer, custom Arabian trail ({partnerVar.label} • ₹{partnerVar.price})
                  </p>
                </div>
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
                      image: activeImg,
                    });
                    addToCart({
                      productId: layeringPartner.id,
                      slug: layeringPartner.slug,
                      title: layeringPartner.title,
                      variantId: partnerVar.id,
                      variantName: partnerVar.label,
                      price: partnerVar.price,
                      image: getVariantImage(layeringPartner.images, partnerVar.label),
                    });
                  }}
                  className="btn-outline-gold rounded-lg px-4 py-2.5 text-[11px]"
                >
                  + Add Both (₹{(activeVar?.price ?? 0) + partnerVar.price})
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Details Column */}
        <div className="lg:col-span-6">
          <div className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
            {product.category} — {product.concentration}
          </div>
          <h1 className="mt-1.5 font-serif text-4xl font-light tracking-[-0.02em] sm:text-5xl" style={{ color: "var(--text)" }}>
            {product.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="tabular-nums text-3xl font-semibold" style={{ color: "var(--gold)" }}>
              ₹{activeVar?.price ?? 0}
            </span>
            {activeVar?.compareAtPrice && activeVar.compareAtPrice > activeVar.price && (
              <span className="tabular-nums text-lg line-through" style={{ color: "var(--text-muted)" }}>
                ₹{activeVar.compareAtPrice}
              </span>
            )}
            {isOut ? (
              <span className="rounded-full bg-red-900/80 px-3 py-1 text-xs font-semibold text-red-200">
                Out of Stock
              </span>
            ) : (
              <span
                className="tabular-nums inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium"
                style={{ borderColor: "var(--border-strong)", color: "var(--gold)" }}
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" /> In Stock ({activeVar.stock} available)
              </span>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            {product.shortDescription || product.description}
          </p>

          {/* Bottle Size Selector */}
          <div className="mt-6">
            <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--gold)" }}>
              Select Bottle Size
            </div>
            <div className="flex flex-wrap gap-2.5">
              {validVariants.map((v, idx) => {
                const active = idx === selectedIdx;
                const soldOut = v.stock <= 0;
                return (
                  <button
                    key={v.id}
                    onClick={() => handleSelectSize(idx)}
                    className="rounded-lg border px-4 py-2.5 text-sm transition-all"
                    style={{
                      borderColor: active ? "var(--gold)" : "var(--border)",
                      background: active ? "rgba(212,175,55,0.16)" : "var(--bg-card)",
                      color: active ? "var(--gold)" : "var(--text)",
                      opacity: soldOut ? 0.55 : 1,
                      fontWeight: active ? 700 : 500,
                    }}
                  >
                    {v.label} • ₹{v.price} {soldOut ? "(Out)" : ""}
                  </button>
                );
              })}
            </div>

            {/* Visual Spray Count Value Guide */}
            {activeVar && /ml/i.test(activeVar.label) && (
              <div
                className="mt-3 flex items-center justify-between rounded-lg border px-3.5 py-2 text-xs"
                style={{ borderColor: "var(--border)", background: "var(--bg-elevated)" }}
              >
                <span style={{ color: "var(--text-muted)" }}>
                  <strong style={{ color: "var(--gold)" }}>{activeVar.label}</strong> lasts{" "}
                  {/50/i.test(activeVar.label)
                    ? "~750 sprays (4 to 6 months • Best Value)"
                    : /30/i.test(activeVar.label)
                    ? "~450 sprays (2 to 3 months daily)"
                    : "~150 sprays (2 to 3 weeks travel)"}
                </span>
              </div>
            )}
          </div>

          {/* Add to Bag OR Notify Me When Restocked */}
          {isOut ? (
            <form
              onSubmit={handleRestockAlert}
              className="mt-6 rounded-xl border p-4"
              style={{ borderColor: "var(--border-strong)", background: "var(--bg-card)" }}
            >
              <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                <Bell className="h-4 w-4" /> Notify Me When {activeVar?.label} Is Back
              </div>
              {alertSaved ? (
                <p className="text-xs" style={{ color: "var(--gold)" }}>
                  ✓ You’re on the priority restock list for {product.title} ({activeVar?.label})!
                </p>
              ) : (
                <div className="flex gap-2">
                  <input
                    required
                    value={alertContact}
                    onChange={(e) => setAlertContact(e.target.value)}
                    placeholder="Enter WhatsApp number or Email"
                    className="lux-input flex-1 rounded-lg px-3 py-2 text-xs"
                  />
                  <button type="submit" className="btn-gold rounded-lg px-4 py-2 text-xs">
                    Notify Me
                  </button>
                </div>
              )}
            </form>
          ) : (
            <div className="mt-6 space-y-3">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!activeVar) return;
                    addToCart({
                      productId: product.id,
                      slug: product.slug,
                      title: product.title,
                      variantId: activeVar.id,
                      variantName: activeVar.label,
                      price: activeVar.price,
                      image: activeImg,
                    });
                  }}
                  className="btn-outline-gold rounded-xl py-3.5 text-xs font-bold"
                >
                  Add to Bag — ₹{activeVar.price}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!activeVar) return;
                    addToCart({
                      productId: product.id,
                      slug: product.slug,
                      title: product.title,
                      variantId: activeVar.id,
                      variantName: activeVar.label,
                      price: activeVar.price,
                      image: activeImg,
                    });
                    setCartOpen(false);
                    router.push("/checkout");
                  }}
                  className="btn-gold rounded-xl py-3.5 text-xs font-bold"
                >
                  Buy Now (UPI) — ₹{activeVar.price}
                </button>
              </div>

              {/* Smart Gift Hamper Upsell */}
              <div
                className="flex items-center justify-between gap-3 rounded-xl border p-3.5"
                style={{
                  borderColor: "var(--border-strong)",
                  background: "var(--gold-tint)",
                }}
              >
                <div className="flex items-center gap-2.5">
                  <Gift className="h-4 w-4 shrink-0" style={{ color: "var(--gold)" }} aria-hidden="true" />
                  <div>
                    <div className="text-xs font-bold" style={{ color: "var(--gold)" }}>
                      Make it a 3×10ml Gift Hamper — ₹399
                    </div>
                    <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      Bundle any 3 pocket sprays and save automatically
                    </div>
                  </div>
                </div>
                <Link
                  href="/discovery-pack"
                  className="btn-gold shrink-0 rounded-lg px-3 py-2 text-[11px] font-bold"
                >
                  Build
                </Link>
              </div>
            </div>
          )}

          {/* Pincode Delivery Estimator */}
          <div className="mt-5 rounded-xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg-card)" }}>
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--gold)" }}>
              <MapPin className="h-3.5 w-3.5" /> Check Delivery Timeline
            </div>
            <div className="flex gap-2">
              <input
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit Pincode (e.g. 400050)"
                className="lux-input flex-1 rounded-lg px-3 py-2 text-xs"
              />
              <button type="button" onClick={checkPincode} className="btn-outline-gold rounded-lg px-4 py-2 text-xs">
                Check
              </button>
            </div>
            {deliveryMsg && (
              <p className="mt-2 text-xs font-medium" style={{ color: "var(--gold)" }}>
                {deliveryMsg}
              </p>
            )}
          </div>

          {/* Scent Performance Meters */}
          <div className="mt-6 rounded-xl border p-5" style={{ borderColor: "var(--border)", background: "var(--bg-card)" }}>
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em]" style={{ color: "var(--gold)" }}>
              <Sparkles className="h-4 w-4" /> Scent Performance Profile
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <div className="mb-1 flex justify-between">
                  <span style={{ color: "var(--text-muted)" }}>Longevity ({product.longevity})</span>
                  <span className="font-bold" style={{ color: "var(--gold)" }}>{longevityPct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ background: "var(--bg-elevated)" }}>
                  <div className="h-full rounded-full" style={{ width: `${longevityPct}%`, background: "var(--gold-gradient)" }} />
                </div>
              </div>
              <div>
                <div className="mb-1 flex justify-between">
                  <span style={{ color: "var(--text-muted)" }}>Projection / Sillage</span>
                  <span className="font-bold" style={{ color: "var(--gold)" }}>Strong ({projectionPct}%)</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ background: "var(--bg-elevated)" }}>
                  <div className="h-full rounded-full" style={{ width: `${projectionPct}%`, background: "var(--gold-gradient)" }} />
                </div>
              </div>
              <div className="flex justify-between pt-1">
                <span style={{ color: "var(--text-muted)" }}>Best Time & Season</span>
                <span className="font-semibold" style={{ color: "var(--gold)" }}>{bestTime}</span>
              </div>
            </div>
          </div>

          <FragranceNotesPyramid
            topNotes={product.topNotes}
            heartNotes={product.heartNotes}
            baseNotes={product.baseNotes}
            longevity={product.longevity}
            concentration={product.concentration}
          />
        </div>
      </div>

      {/* ==================== REAL CUSTOMER REVIEWS SECTION ==================== */}
      <section className="mt-14 border-t pt-12" style={{ borderColor: "var(--border)" }}>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="tabular-nums font-serif text-3xl font-light" style={{ color: "var(--text)" }}>
              Customer Reviews ({initialReviews.length})
            </h2>

            {initialReviews.length === 0 ? (
              <p className="mt-4 text-sm" style={{ color: "var(--text-muted)" }}>
                Be the first to review {product.title}!
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {initialReviews.map((r) => (
                  <div key={r.id} className="lux-card rounded-xl p-5">
                    <div className="flex items-center justify-between">
                      <div className="flex gap-1" style={{ color: "var(--gold)" }}>
                        {Array.from({ length: r.rating }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                      <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                        {new Date(r.createdAt).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm" style={{ color: "var(--text)" }}>
                      “{r.comment}”
                    </p>
                    <div className="mt-2 text-xs font-semibold" style={{ color: "var(--gold)" }}>
                      {r.customerName} • {r.city}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleSubmitReview} className="lux-card h-fit rounded-2xl p-6 lg:col-span-5">
            <h3 className="font-serif text-2xl" style={{ color: "var(--gold)" }}>
              Write a Review
            </h3>
            {revSubmitted ? (
              <p className="mt-4 text-sm" style={{ color: "var(--gold)" }}>
                ✓ Thank you! Your review has been sent to our Admin team for approval.
              </p>
            ) : (
              <div className="mt-4 space-y-3.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>Your Rating:</span>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      type="button"
                      key={n}
                      onClick={() => setRevRating(n)}
                      style={{ color: n <= revRating ? "var(--gold)" : "var(--border-strong)" }}
                    >
                      <Star className={`h-5 w-5 ${n <= revRating ? "fill-current" : ""}`} />
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    placeholder="Your Name"
                    className="lux-input rounded-lg px-3 py-2 text-xs"
                  />
                  <input
                    value={revCity}
                    onChange={(e) => setRevCity(e.target.value)}
                    placeholder="City (e.g. Mumbai)"
                    className="lux-input rounded-lg px-3 py-2 text-xs"
                  />
                </div>
                <textarea
                  required
                  rows={3}
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder={`Share how ${product.title} performed on your skin...`}
                  className="lux-input w-full rounded-lg px-3 py-2 text-xs"
                />
                <button type="submit" className="btn-gold w-full rounded-lg py-3 text-xs">
                  Submit Review
                </button>
              </div>
            )}
          </form>
        </div>
      </section>

      {/* Sticky Mobile Quick-Buy Bar */}
      {!isOut && activeVar && (
        <div
          className="fixed bottom-[54px] left-0 right-0 z-30 flex items-center justify-between border-t px-4 py-2.5 md:hidden"
          style={{ background: "var(--nav-bg)", borderColor: "var(--border-strong)" }}
        >
          <div className="min-w-0 pr-2">
            <div className="truncate font-serif text-base leading-tight" style={{ color: "var(--text)" }}>
              {product.title}
            </div>
            <div className="tabular-nums text-xs font-bold" style={{ color: "var(--gold)" }}>
              {activeVar.label} • ₹{activeVar.price}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              addToCart({
                productId: product.id,
                slug: product.slug,
                title: product.title,
                variantId: activeVar.id,
                variantName: activeVar.label,
                price: activeVar.price,
                image: activeImg,
              });
              setCartOpen(false);
              router.push("/checkout");
            }}
            className="btn-gold shrink-0 rounded-xl px-4 py-2.5 text-[11px] font-bold"
          >
            Buy Now (UPI)
          </button>
        </div>
      )}
    </div>
  );
}
