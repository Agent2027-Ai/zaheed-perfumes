"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sun, Moon, ShoppingBag, User, Home, Sparkles, Search, X, Gift, Instagram, Youtube, MessageCircle } from "lucide-react";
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
  const { theme, toggleTheme, cartCount, setCartOpen } = useApp();

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchHit[]>([]);
  const [searching, setSearching] = useState(false);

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
        className="border-b px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em]"
        style={{ background: "var(--bg-elevated)", borderColor: "var(--border)", color: "var(--gold)" }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <span className="truncate">Complimentary Shipping Above ₹499 &nbsp;•&nbsp; Gift Hamper at ₹399</span>
          <div className="hidden items-center gap-3 sm:flex">
            <a href="https://www.instagram.com/zaheed_perfumes/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:opacity-75">
              <Instagram className="h-3.5 w-3.5" />
            </a>
            <a href="https://www.youtube.com/@blogsft.zaheed6238/videos" target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="hover:opacity-75">
              <Youtube className="h-3.5 w-3.5" />
            </a>
            <a href="https://wa.me/918693823006" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="hover:opacity-75">
              <MessageCircle className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>

      <header
        className="sticky top-0 z-40 border-b backdrop-blur-xl"
        style={{ background: "var(--nav-bg)", borderColor: "var(--border)" }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center">
            <img
              src="/images/zaheed-logo-nav.png"
              alt="Zaheed Perfumes"
              className="h-9 w-auto object-contain sm:h-12"
            />
          </Link>

          <nav className="hidden items-center gap-6 lg:flex">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="border-b-2 pb-1 text-xs font-medium uppercase tracking-[0.14em] transition-colors"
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

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Instant Live Search Button */}
            <button
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border p-2 text-xs font-medium sm:px-3 sm:py-1.5"
              style={{ background: "var(--bg-card)", borderColor: "var(--border)", color: "var(--gold)" }}
              aria-label="Search fragrances"
            >
              <Search className="h-4 w-4" />
              <span className="hidden xl:inline">Search</span>
            </button>

            <button
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 rounded-full border p-2 text-[11px] font-semibold uppercase tracking-wider transition-all sm:px-3 sm:py-1.5"
              style={{
                background: "var(--bg-card)",
                borderColor: "var(--border-strong)",
                color: "var(--gold)",
              }}
              aria-label="Toggle Light or Dark Mode"
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
            </button>

            <Link
              href="/account"
              className="hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium sm:inline-flex"
              style={{ background: "var(--bg-card)", borderColor: "var(--border)", color: "var(--gold)" }}
              aria-label="Customer Account"
            >
              <User className="h-4 w-4" />
              <span className="hidden xl:inline">Account</span>
            </Link>

            <button
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold"
              style={{ background: "var(--bg-card)", borderColor: "var(--border-strong)", color: "var(--gold)" }}
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Bag</span>
              <span
                className="rounded-full px-1.5 py-0.5 text-[10px] font-bold"
                style={{ background: "var(--gold-gradient)", color: "var(--btn-text)" }}
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Instant Live Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-16 backdrop-blur-sm sm:pt-24"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="lux-card w-full max-w-xl overflow-hidden rounded-2xl"
            style={{ borderColor: "var(--border-strong)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b px-4 py-3.5" style={{ borderColor: "var(--border)" }}>
              <Search className="h-5 w-5 shrink-0" style={{ color: "var(--gold)" }} />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search oudh, vanilla, peach, gift set..."
                className="w-full bg-transparent text-sm outline-none"
                style={{ color: "var(--text)" }}
              />
              <button onClick={() => setSearchOpen(false)} style={{ color: "var(--gold)" }}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3">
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
                      className="flex items-center gap-3.5 rounded-lg p-2.5 transition-colors hover:bg-[rgba(212,175,55,0.08)]"
                    >
                      <img
                        src={hit.images[0] || "/images/zaheed/brand-rbwei5.webp"}
                        alt={hit.title}
                        className="h-12 w-12 rounded-lg border object-cover"
                        style={{ borderColor: "var(--border)" }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-serif text-lg font-semibold" style={{ color: "var(--gold)" }}>
                          {hit.title}
                        </div>
                        <div className="truncate text-[11px]" style={{ color: "var(--text-muted)" }}>
                          {hit.category} • {hit.topNotes || "Arabian Luxury Blend"}
                        </div>
                      </div>
                      <div className="text-sm font-bold">₹{hit.minPrice}+</div>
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
        className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t py-2.5 backdrop-blur-xl md:hidden"
        style={{ background: "var(--nav-bg)", borderColor: "var(--border)" }}
      >
        <Link
          href="/"
          className="flex flex-col items-center gap-1 text-[10px] uppercase tracking-wider"
          style={{ color: pathname === "/" ? "var(--gold)" : "var(--text-muted)" }}
        >
          <Home className="h-4 w-4" />
          Shop
        </Link>
        <Link
          href="/discovery-pack"
          className="flex flex-col items-center gap-1 text-[10px] uppercase tracking-wider"
          style={{ color: pathname === "/discovery-pack" ? "var(--gold)" : "var(--text-muted)" }}
        >
          <Gift className="h-4 w-4" />
          Hamper
        </Link>
        <Link
          href="/scent-finder"
          className="flex flex-col items-center gap-1 text-[10px] uppercase tracking-wider"
          style={{ color: pathname === "/scent-finder" ? "var(--gold)" : "var(--text-muted)" }}
        >
          <Sparkles className="h-4 w-4" />
          Quiz
        </Link>
        <button
          onClick={() => setCartOpen(true)}
          className="flex flex-col items-center gap-1 text-[10px] uppercase tracking-wider"
          style={{ color: "var(--gold)" }}
        >
          <ShoppingBag className="h-4 w-4" />
          Bag ({cartCount})
        </button>
        <Link
          href="/account"
          className="flex flex-col items-center gap-1 text-[10px] uppercase tracking-wider"
          style={{ color: pathname === "/account" ? "var(--gold)" : "var(--text-muted)" }}
        >
          <User className="h-4 w-4" />
          Account
        </Link>
      </nav>
    </>
  );
}
