"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sun,
  Moon,
  User,
  Home,
  Sparkles,
  Search,
  X,
  Gift,
  Instagram,
  Youtube,
  MessageCircle,
} from "lucide-react";
import { BoutiqueBagIcon } from "./LuxuryIcons";
import { useApp } from "./Providers";

interface SearchHit {
  id: string;
  slug: string;
  title: string;
  category: string;
  minPrice: number;
  images: string[];
  topNotes: string;
}

export function StoreHeader() {
  const pathname = usePathname();
  const { theme, toggleTheme, cartCount, cartOpen, setCartOpen } = useApp();

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [dispatchCountdown, setDispatchCountdown] = useState("02h 14m");

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const cutoff = new Date(now);
      cutoff.setHours(18, 0, 0, 0);
      if (now >= cutoff) cutoff.setDate(cutoff.getDate() + 1);
      const diffSec = Math.max(0, Math.floor((cutoff.getTime() - now.getTime()) / 1000));
      const h = String(Math.floor(diffSec / 3600)).padStart(2, "0");
      const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, "0");
      setDispatchCountdown(`${h}h ${m}m`);
    };
    updateCountdown();
    const id = setInterval(updateCountdown, 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const t = setTimeout(() => {
      setSearching(true);
      fetch(`/api/products?q=${encodeURIComponent(query.trim())}`)
        .then((r) => r.json())
        .then((d) => setResults((d.products || []).slice(0, 6)))
        .finally(() => setSearching(false));
    }, 180);
    return () => clearTimeout(t);
  }, [query, searchOpen]);

  // Hide customer storefront header on dedicated Admin Portal
  if (pathname?.startsWith("/admin")) return null;

  const navItems = [
    { href: "/", label: "Collection" },
    { href: "/discovery-pack", label: "Gift Hamper" },
    { href: "/scent-finder", label: "Scent Quiz" },
    { href: "/shop?category=For%20Him", label: "For Him" },
    { href: "/shop?category=For%20Her", label: "For Her" },
  ];

  return (
    <>
      <div
        className="border-b px-4 py-2 text-[11px] font-medium tracking-[0.04em]"
        style={{ background: "var(--bg-elevated)", borderColor: "var(--border)", color: "var(--text-muted)" }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <p className="truncate">
            Order in{" "}
            <span
              className="tabular-nums rounded px-1.5 py-0.5 font-semibold"
              style={{ background: "var(--gold-tint)", color: "var(--gold)" }}
            >
              {dispatchCountdown}
            </span>{" "}
            for <strong style={{ color: "var(--text)" }}>Same-Day Mumbai Dispatch</strong>
            <span className="mx-2 opacity-40">•</span>
            Free Shipping above <span className="tabular-nums font-semibold" style={{ color: "var(--gold)" }}>₹499</span>
            <span className="mx-2 hidden opacity-40 sm:inline">•</span>
            <span className="hidden sm:inline">
              3×10ml Gift Hamper <span className="tabular-nums font-semibold" style={{ color: "var(--gold)" }}>₹399</span>
            </span>
          </p>
          <div className="hidden items-center gap-3.5 sm:flex" style={{ color: "var(--gold)" }}>
            <a
              href="https://www.instagram.com/zaheed_perfumes/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="transition-opacity hover:opacity-75"
            >
              <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href="https://www.youtube.com/@blogsft.zaheed6238/videos"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="transition-opacity hover:opacity-75"
            >
              <Youtube className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href="https://wa.me/918693823006"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="transition-opacity hover:opacity-75"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <header
        className="sticky top-0 z-40 border-b"
        style={{ background: "var(--nav-bg)", borderColor: "var(--border)" }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center" aria-label="Zaheed Perfumes home">
            <img
              src="/images/zaheed-logo-nav.png"
              alt="Zaheed Perfumes"
              className="h-9 w-auto object-contain sm:h-11"
            />
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className="border-b-2 py-1 text-xs font-medium tracking-[0.08em] transition-colors hover:opacity-90"
                  style={{
                    color: active ? "var(--gold)" : "var(--text-muted)",
                    borderColor: active ? "var(--gold)" : "transparent",
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-full border px-3 text-xs font-medium transition-colors hover:border-[var(--gold)]"
              style={{ background: "var(--bg-card)", borderColor: "var(--border)", color: "var(--text)" }}
              aria-label="Search fragrances"
            >
              <Search className="h-4 w-4" style={{ color: "var(--gold)" }} aria-hidden="true" />
              <span className="hidden xl:inline">Search</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-10 items-center gap-2 rounded-full border px-3 text-xs font-medium transition-colors hover:border-[var(--gold)]"
              style={{
                background: "var(--bg-card)",
                borderColor: "var(--border)",
                color: "var(--text)",
              }}
              aria-label={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" style={{ color: "var(--gold)" }} aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" style={{ color: "var(--gold)" }} aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
            </button>

            <Link
              href="/account"
              className="hidden h-10 items-center gap-2 rounded-full border px-3 text-xs font-medium transition-colors hover:border-[var(--gold)] sm:inline-flex"
              style={{ background: "var(--bg-card)", borderColor: "var(--border)", color: "var(--text)" }}
              aria-label="Customer Account"
            >
              <User className="h-4 w-4" style={{ color: "var(--gold)" }} aria-hidden="true" />
              <span className="hidden xl:inline">Account</span>
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-xs font-semibold transition-colors hover:border-[var(--gold)]"
              style={{ background: "var(--bg-card)", borderColor: "var(--border-strong)", color: "var(--gold)" }}
              aria-label={`Open shopping bag, ${cartCount} items`}
            >
              <BoutiqueBagIcon className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Bag</span>
              <span
                className="tabular-nums inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold"
                style={{ background: "var(--btn-bg)", color: "var(--btn-text)" }}
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Instant Live Search Dialog */}
      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Search fragrances"
          className="animate-backdrop fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-16 backdrop-blur-sm sm:pt-24"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="animate-modal lux-card w-full max-w-xl overflow-hidden rounded-2xl"
            style={{ borderColor: "var(--border-strong)", boxShadow: "var(--shadow)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b px-4 py-3.5" style={{ borderColor: "var(--border)" }}>
              <Search className="h-4 w-4 shrink-0" style={{ color: "var(--gold)" }} aria-hidden="true" />
              <input
                autoFocus
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search oudh, vanilla, peach, gift set..."
                aria-label="Search fragrances by name or note"
                className="w-full bg-transparent text-sm outline-none"
                style={{ color: "var(--text)" }}
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-[var(--bg-subtle)]"
                style={{ color: "var(--text-muted)" }}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-2.5">
              {searching ? (
                <div className="py-8 text-center text-xs" style={{ color: "var(--text-muted)" }}>
                  Searching fragrances...
                </div>
              ) : results.length === 0 ? (
                <div className="py-8 text-center text-xs" style={{ color: "var(--text-muted)" }}>
                  No fragrances matched “{query}”. Try “oudh”, “vanilla”, or “rose”.
                </div>
              ) : (
                <div className="divide-y" style={{ borderColor: "var(--border)" }}>
                  {results.map((hit) => (
                    <Link
                      key={hit.id}
                      href={`/product/${hit.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-3.5 rounded-lg p-2.5 transition-colors hover:bg-[var(--bg-subtle)]"
                    >
                      <img
                        src={hit.images[0] || "/images/zaheed/brand-rbwei5.webp"}
                        alt={hit.title}
                        className="h-12 w-12 rounded-lg border object-cover"
                        style={{ borderColor: "var(--border)" }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-serif text-lg font-medium" style={{ color: "var(--text)" }}>
                          {hit.title}
                        </div>
                        <div className="truncate text-xs" style={{ color: "var(--text-muted)" }}>
                          {hit.category} — {hit.topNotes || "Arabian Luxury Blend"}
                        </div>
                      </div>
                      <div className="tabular-nums text-sm font-semibold" style={{ color: "var(--gold)" }}>
                        ₹{hit.minPrice}+
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sticky Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t md:hidden"
        style={{ background: "var(--nav-bg)", borderColor: "var(--border)" }}
      >
        <Link
          href="/"
          className="flex min-h-[54px] flex-col items-center justify-center gap-1 text-[11px] font-medium"
          style={{ color: !cartOpen && pathname === "/" ? "var(--gold)" : "var(--text-muted)" }}
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          Shop
        </Link>
        <Link
          href="/discovery-pack"
          className="flex min-h-[54px] flex-col items-center justify-center gap-1 text-[11px] font-medium"
          style={{ color: !cartOpen && pathname === "/discovery-pack" ? "var(--gold)" : "var(--text-muted)" }}
        >
          <Gift className="h-4 w-4" aria-hidden="true" />
          Hamper
        </Link>
        <Link
          href="/scent-finder"
          className="flex min-h-[54px] flex-col items-center justify-center gap-1 text-[11px] font-medium"
          style={{ color: !cartOpen && pathname === "/scent-finder" ? "var(--gold)" : "var(--text-muted)" }}
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Quiz
        </Link>
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="flex min-h-[54px] flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors"
          style={{ color: cartOpen || pathname === "/checkout" ? "var(--gold)" : "var(--text-muted)" }}
        >
          <BoutiqueBagIcon className="h-4 w-4" aria-hidden="true" />
          <span className="tabular-nums">Bag ({cartCount})</span>
        </button>
        <Link
          href="/account"
          className="flex min-h-[54px] flex-col items-center justify-center gap-1 text-[11px] font-medium"
          style={{ color: !cartOpen && pathname === "/account" ? "var(--gold)" : "var(--text-muted)" }}
        >
          <User className="h-4 w-4" aria-hidden="true" />
          Account
        </Link>
      </nav>
    </>
  );
}
