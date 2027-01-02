"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { X, Trash2, Sparkles, Plus } from "lucide-react";
import { BoutiqueBagIcon } from "./LuxuryIcons";
import { calculateBundleRewards } from "@/lib/format";

export interface CartItem {
  productId: string;
  slug: string;
  title: string;
  variantId: string;
  variantName: string;
  price: number;
  image: string;
  quantity: number;
}

interface UpsellItem {
  productId: string;
  slug: string;
  title: string;
  variantId: string;
  variantName: string;
  price: number;
  image: string;
}

interface AppContextType {
  theme: "dark" | "bright";
  toggleTheme: () => void;
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  updateQty: (productId: string, variantId: string, delta: number) => void;
  removeItem: (productId: string, variantId: string) => void;
  clearCart: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  cartCount: number;
  cartSubtotal: number;
  bundleDiscount: number;
  wishlist: string[];
  toggleWishlist: (productId: string, title?: string) => void;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside Providers");
  return ctx;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<"dark" | "bright">("dark");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [upsells, setUpsells] = useState<UpsellItem[]>([]);

  useEffect(() => {
    const savedTheme = localStorage.getItem("zaheed_theme_v3");
    if (savedTheme === "bright" || savedTheme === "dark") {
      setTheme(savedTheme);
      document.documentElement.setAttribute("data-theme", savedTheme);
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
    }
    try {
      const savedCart = JSON.parse(localStorage.getItem("zaheed_cart") || "[]");
      if (Array.isArray(savedCart)) setCart(savedCart);
      const savedWish = JSON.parse(localStorage.getItem("zaheed_wishlist") || "[]");
      if (Array.isArray(savedWish)) setWishlist(savedWish);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("zaheed_theme_v3", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("zaheed_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("zaheed_wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  const toggleWishlist = (productId: string, title?: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        if (title) showToast(`Removed ${title} from Saved Scents`);
        return prev.filter((id) => id !== productId);
      }
      if (title) showToast(`Saved ${title} to your Wishlist ♡`);
      return [...prev, productId];
    });
  };

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cartOpen]);

  // Load 10ml pocket spray upsells when cart opens
  useEffect(() => {
    if (!cartOpen || upsells.length > 0) return;
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => {
        const list: UpsellItem[] = [];
        for (const p of d.products || []) {
          const v10 = (p.variants || []).find((v: { label: string; stock: number }) => /10\s*ml/i.test(v.label) && v.stock > 0);
          if (v10) {
            list.push({
              productId: p.id,
              slug: p.slug,
              title: p.title,
              variantId: v10.id,
              variantName: v10.label,
              price: v10.price,
              image: (p.images && p.images[1]) || (p.images && p.images[0]) || "/images/zaheed/brand-rbwei5.webp",
            });
          }
        }
        setUpsells(list);
      })
      .catch(() => {});
  }, [cartOpen, upsells.length]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "bright" : "dark"));

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2600);
  };

  const addToCart = (item: Omit<CartItem, "quantity">, qty = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex((x) => x.productId === item.productId && x.variantId === item.variantId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
        return next;
      }
      return [...prev, { ...item, quantity: qty }];
    });
    showToast(`Added ${item.title} (${item.variantName}) to your bag`);
    setCartOpen(true);
  };

  const updateQty = (productId: string, variantId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((x) =>
          x.productId === productId && x.variantId === variantId
            ? { ...x, quantity: x.quantity + delta }
            : x
        )
        .filter((x) => x.quantity > 0)
    );
  };

  const removeItem = (productId: string, variantId: string) => {
    setCart((prev) => prev.filter((x) => !(x.productId === productId && x.variantId === variantId)));
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
  const { subtotal: cartSubtotal, afterHamper, bundleDiscount, netSubtotal } = calculateBundleRewards(cart);
  const tierProgressPct = Math.min(100, Math.round((afterHamper / 1499) * 100));

  const visibleUpsells = upsells.filter((u) => !cart.some((c) => c.productId === u.productId && c.variantId === u.variantId));

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        cart,
        addToCart,
        updateQty,
        removeItem,
        clearCart,
        cartOpen,
        setCartOpen,
        cartCount,
        cartSubtotal,
        bundleDiscount,
        wishlist,
        toggleWishlist,
        showToast,
      }}
    >
      {children}

      {/* Slide-Over Cart Drawer */}
      {cartOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
          onClick={() => setCartOpen(false)}
          className="animate-backdrop fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-drawer flex h-full w-full max-w-md flex-col border-l"
            style={{ background: "var(--bg-card)", borderColor: "var(--border-strong)", boxShadow: "var(--shadow)" }}
          >
            <div
              className="flex items-center justify-between border-b px-6 py-4"
              style={{ borderColor: "var(--border)" }}
            >
              <div className="flex items-center gap-2.5">
                <BoutiqueBagIcon className="h-5 w-5" style={{ color: "var(--gold)" }} aria-hidden="true" />
                <h2 className="tabular-nums font-serif text-2xl font-medium" style={{ color: "var(--text)" }}>
                  Your Bag ({cartCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-[var(--bg-subtle)]"
                style={{ color: "var(--text-muted)" }}
                aria-label="Close bag"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* 3-Tier Golden Rewards Bar (AOV Booster) */}
            <div className="border-b px-6 py-4" style={{ borderColor: "var(--border)" }}>
              <div className="mb-2 text-xs leading-relaxed">
                {afterHamper >= 1499 ? (
                  <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: "var(--gold)" }}>
                    <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    All 3 VIP Rewards unlocked: Free Shipping, Free Mystery 10ml & ₹100 Off.
                  </span>
                ) : afterHamper >= 999 ? (
                  <span style={{ color: "var(--text-muted)" }}>
                    Free 10ml Mystery Spray unlocked. Add <strong className="tabular-nums" style={{ color: "var(--gold)" }}>₹{1499 - afterHamper}</strong> for ₹100 Off.
                  </span>
                ) : afterHamper >= 499 ? (
                  <span style={{ color: "var(--text-muted)" }}>
                    Free Shipping unlocked. Add <strong className="tabular-nums" style={{ color: "var(--gold)" }}>₹{999 - afterHamper}</strong> for a Free 10ml Mystery Spray.
                  </span>
                ) : (
                  <span style={{ color: "var(--text-muted)" }}>
                    Add <strong className="tabular-nums" style={{ color: "var(--gold)" }}>₹{499 - afterHamper}</strong> for Complimentary Shipping.
                  </span>
                )}
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ background: "var(--bg-subtle)" }}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${tierProgressPct}%`, background: "var(--gold)" }}
                />
              </div>
              <div className="tabular-nums mt-2 flex justify-between text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
                <span style={{ color: afterHamper >= 499 ? "var(--gold)" : undefined }}>₹499 Free Ship</span>
                <span style={{ color: afterHamper >= 999 ? "var(--gold)" : undefined }}>₹999 Free 10ml</span>
                <span style={{ color: afterHamper >= 1499 ? "var(--gold)" : undefined }}>₹1499 ₹100 Off</span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {cart.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="mb-4 text-sm" style={{ color: "var(--text-muted)" }}>
                    Your fragrance bag is empty.
                  </p>
                  <Link
                    href="/discovery-pack"
                    onClick={() => setCartOpen(false)}
                    className="btn-gold inline-block rounded px-6 py-3 text-xs"
                  >
                    Build Gift Hamper (₹399)
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => (
                    <div
                      key={`${item.productId}-${item.variantId}`}
                      className="flex items-center gap-4 border-b pb-4"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <img
                        src={item.image || "/images/zaheed/brand-rbwei5.webp"}
                        alt={item.title}
                        className="h-16 w-16 rounded-lg border object-cover"
                        style={{ borderColor: "var(--border)" }}
                      />
                      <div className="flex-1">
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={() => setCartOpen(false)}
                          className="font-serif text-lg font-semibold"
                          style={{ color: "var(--gold)" }}
                        >
                          {item.title}
                        </Link>
                        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                          {item.variantName} • ₹{item.price}
                        </p>
                        <div className="mt-2.5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateQty(item.productId, item.variantId, -1)}
                            aria-label={`Decrease quantity of ${item.title}`}
                            className="flex h-8 w-8 items-center justify-center rounded-md border text-xs font-bold transition-colors hover:border-[var(--gold)]"
                            style={{ borderColor: "var(--border-strong)", color: "var(--gold)" }}
                          >
                            -
                          </button>
                          <span className="tabular-nums min-w-[20px] text-center text-xs font-semibold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.productId, item.variantId, 1)}
                            aria-label={`Increase quantity of ${item.title}`}
                            className="flex h-8 w-8 items-center justify-center rounded-md border text-xs font-bold transition-colors hover:border-[var(--gold)]"
                            style={{ borderColor: "var(--border-strong)", color: "var(--gold)" }}
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">₹{item.price * item.quantity}</p>
                        <button
                          onClick={() => removeItem(item.productId, item.variantId)}
                          className="mt-2 opacity-60 hover:opacity-100"
                          style={{ color: "var(--text-muted)" }}
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 1-Click 10ml Pocket Spray Upsell inside Cart Drawer */}
              {visibleUpsells.length > 0 && (
                <div className="mt-6 rounded-xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg-elevated)" }}>
                  <div className="mb-3 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                    <Sparkles className="h-3.5 w-3.5" /> Add a 10ml Spray (Gift Hamper ₹399)
                  </div>
                  <div className="space-y-2.5">
                    {visibleUpsells.slice(0, 2).map((u) => (
                      <div key={u.variantId} className="flex items-center gap-3">
                        <img
                          src={u.image}
                          alt={u.title}
                          className="h-11 w-11 rounded-md border object-cover"
                          style={{ borderColor: "var(--border)" }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-serif text-sm font-semibold" style={{ color: "var(--gold)" }}>
                            {u.title}
                          </div>
                          <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                            10 ml • ₹{u.price}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => addToCart(u, 1)}
                          className="btn-outline-gold inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-[10px]"
                        >
                          <Plus className="h-3 w-3" /> Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t p-6" style={{ borderColor: "var(--border)" }}>
                {bundleDiscount > 0 && (
                  <div className="mb-2 flex items-center justify-between text-xs font-semibold" style={{ color: "var(--gold)" }}>
                    <span>Gift Hamper & VIP Rewards</span>
                    <span>Save ₹{bundleDiscount}</span>
                  </div>
                )}
                <div className="mb-4 flex items-center justify-between text-lg font-semibold">
                  <span>Subtotal</span>
                  <span style={{ color: "var(--gold)" }}>₹{netSubtotal}</span>
                </div>
                <Link
                  href="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="btn-gold block w-full rounded-xl py-3.5 text-center text-xs font-bold"
                >
                  Checkout Securely via UPI / Card — ₹{netSubtotal}
                </Link>
                <p className="mt-2.5 text-center text-[10.5px]" style={{ color: "var(--text-muted)" }}>
                  100% Prepaid · Razorpay Secured · Fast Mumbai Dispatch
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast fixed bottom-32 right-5 z-50 rounded-lg border px-5 py-3 text-xs font-medium md:bottom-20"
          style={{ background: "var(--bg-card)", borderColor: "var(--gold)", color: "var(--gold)", boxShadow: "var(--shadow)" }}
        >
          {toast}
        </div>
      )}
    </AppContext.Provider>
  );
}
