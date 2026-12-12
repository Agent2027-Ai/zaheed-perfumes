"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";

export function WhatsAppFloat() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  const isProduct = pathname?.startsWith("/product/");
  const slugLabel = isProduct
    ? decodeURIComponent(pathname.replace("/product/", "")).replace(/-/g, " ")
    : "";

  const message = slugLabel
    ? `Hi Zaheed Perfumes! I'm viewing ${slugLabel} and would love a recommendation.`
    : "Hi Zaheed Perfumes! Help me choose my signature fragrance.";

  const href = `https://wa.me/918693823006?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Ask Zaheed Perfumes on WhatsApp"
      className="fixed bottom-20 right-4 z-40 flex items-center gap-2 border px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] shadow-lg transition-opacity hover:opacity-85 md:bottom-6 md:right-6"
      style={{
        background: "var(--btn-bg)",
        color: "var(--btn-text)",
        borderColor: "var(--btn-bg)",
      }}
    >
      <MessageCircle className="h-3.5 w-3.5 shrink-0" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
