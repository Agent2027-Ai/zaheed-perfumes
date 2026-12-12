"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { ProductCard, StoreProduct } from "@/components/ProductCard";

function ShopContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("category") || "ALL";
  const initialQ = searchParams.get("q") || "";

  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(initialCat);
  const [query, setQuery] = useState(initialQ);
  const [sort, setSort] = useState("featured");

  useEffect(() => {
    setCategory(searchParams.get("category") || "ALL");
    setQuery(searchParams.get("q") || "");
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== "ALL") params.set("category", category);
    if (query.trim()) params.set("q", query.trim());
    fetch(`/api/products?${params.toString()}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []))
      .finally(() => setLoading(false));
  }, [category, query]);

  const sorted = [...products].sort((a, b) => {
    const pa = a.variants[0]?.price ?? 0;
    const pb = b.variants[0]?.price ?? 0;
    if (sort === "price-asc") return pa - pb;
    if (sort === "price-desc") return pb - pa;
    return 0;
  });

  const categories = ["ALL", "For Him", "For Her", "Gift Set"];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <span className="text-[11px] font-semibold uppercase tracking-[0.26em]" style={{ color: "var(--gold)" }}>
        Authentic Fragrance Vault
      </span>
      <h1 className="mt-1 font-serif text-4xl sm:text-5xl gold-text">
        {query.toLowerCase() === "oud" ? "Oudh Icons Collection" : "All Zaheed Fragrances"}
      </h1>

      <div className="my-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => {
            const active = category === c;
            return (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className="rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all"
                style={{
                  borderColor: active ? "var(--gold)" : "var(--border)",
                  color: active ? "var(--gold)" : "var(--text-muted)",
                  background: active ? "rgba(212,175,55,0.14)" : "var(--bg-card)",
                }}
              >
                {c === "ALL" ? "All Scents" : c}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: "var(--gold)" }}
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search oudh, vanilla, rose..."
              className="lux-input rounded-full py-2 pl-9 pr-4 text-xs"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="lux-input rounded-full px-4 py-2 text-xs font-semibold"
            style={{ color: "var(--gold)" }}
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-sm" style={{ color: "var(--gold)" }}>
          Loading fragrances...
        </div>
      ) : sorted.length === 0 ? (
        <div className="py-20 text-center text-sm" style={{ color: "var(--text-muted)" }}>
          No fragrances matched your filter.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {sorted.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm">Loading collection...</div>}>
      <ShopContent />
    </Suspense>
  );
}
