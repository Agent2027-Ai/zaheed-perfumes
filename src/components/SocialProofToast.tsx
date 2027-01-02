"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";

const RECENT_ORDERS = [
  { buyer: "Zaid from Andheri", item: "African Oudh (50 ml)", time: "4m ago", img: "/images/zaheed/brand-rbwei5.webp" },
  { buyer: "Sana from Pune", item: "Baddie Boa (50 ml)", time: "9m ago", img: "/images/zaheed/brand-npyvxw.webp" },
  { buyer: "Armaan from Bandra", item: "3×10ml Gift Hamper", time: "14m ago", img: "/images/zaheed/gift-set-1-a5h1mj.webp" },
  { buyer: "Kabir from Thane", item: "Seduction Flare (30 ml)", time: "21m ago", img: "/images/zaheed/brand-u7mt2l.webp" },
];

export function SocialProofToast() {
  const pathname = usePathname();
  const [dismissed, setDismissed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (dismissed) return;
    const showTimer = setTimeout(() => setVisible(true), 4500);
    const rotateTimer = setInterval(() => {
      setIndex((i) => (i + 1) % RECENT_ORDERS.length);
    }, 12000);
    return () => {
      clearTimeout(showTimer);
      clearInterval(rotateTimer);
    };
  }, [dismissed]);

  if (dismissed || !visible) return null;
  if (pathname?.startsWith("/admin") || pathname?.startsWith("/checkout")) return null;

  const entry = RECENT_ORDERS[index];

  return (
    <div
      className="animate-toast fixed bottom-20 left-4 z-30 hidden max-w-[300px] items-center gap-3 rounded-xl border p-2.5 shadow-xl sm:flex md:bottom-5"
      style={{
        background: "var(--bg-card)",
        borderColor: "var(--border-strong)",
      }}
      role="status"
      aria-live="polite"
    >
      <img
        src={entry.img}
        alt={entry.item}
        className="h-10 w-10 shrink-0 rounded-lg border object-cover"
        style={{ borderColor: "var(--border)" }}
      />
      <div className="min-w-0 flex-1 text-[11px] leading-snug">
        <div className="truncate font-semibold" style={{ color: "var(--text)" }}>
          {entry.buyer}
        </div>
        <div className="truncate font-semibold" style={{ color: "var(--gold)" }}>
          Ordered {entry.item}
        </div>
        <div className="text-[10px]" style={{ color: "var(--text-muted)" }}>
          Verified Prepaid · {entry.time}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss notification"
        className="self-start p-0.5 transition-opacity hover:opacity-80"
        style={{ color: "var(--text-muted)" }}
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
