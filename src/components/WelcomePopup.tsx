"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { X, Sparkles, Copy, Check } from "lucide-react";

export function WelcomePopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;
    if (localStorage.getItem("zaheed_welcome_seen")) return;
    const t = setTimeout(() => {
      setOpen(true);
      localStorage.setItem("zaheed_welcome_seen", "1");
    }, 8000);
    return () => clearTimeout(t);
  }, [pathname]);

  if (!open) return null;

  function copyCode() {
    navigator.clipboard?.writeText("ZAHEED10").catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="lux-card relative w-full max-w-md rounded-2xl p-7 text-center"
        style={{ borderColor: "var(--border-strong)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => setOpen(false)}
          className="absolute right-4 top-4 rounded-full p-1.5"
          style={{ color: "var(--gold)" }}
          aria-label="Close welcome offer"
        >
          <X className="h-5 w-5" />
        </button>

        <img src="/images/zaheed-logo-transparent.png" alt="Zaheed Perfumes" className="mx-auto mb-3 h-16 w-auto" />

        <div
          className="mb-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em]"
          style={{ borderColor: "var(--border-strong)", color: "var(--gold)" }}
        >
          <Sparkles className="h-3.5 w-3.5" /> Welcome Gift
        </div>

        <h2 className="font-serif text-3xl gold-shimmer">Unlock 10% Off Today</h2>
        <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
          Enjoy 10% off your first prepaid order above ₹499, plus complimentary Pan India shipping.
        </p>

        <div
          className="my-5 flex items-center justify-between rounded-xl border px-4 py-3"
          style={{ borderColor: "var(--gold)", background: "var(--bg-elevated)" }}
        >
          <span className="font-mono text-lg font-bold tracking-widest" style={{ color: "var(--gold)" }}>
            ZAHEED10
          </span>
          <button
            onClick={copyCode}
            className="btn-gold inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[11px]"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy Code"}
          </button>
        </div>

        <button onClick={() => setOpen(false)} className="text-xs underline" style={{ color: "var(--text-muted)" }}>
          Continue Exploring Fragrances
        </button>
      </div>
    </div>
  );
}
