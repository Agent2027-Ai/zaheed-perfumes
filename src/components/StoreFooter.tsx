"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Instagram, Youtube, MessageCircle } from "lucide-react";

export function StoreFooter() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  const socials = [
    {
      name: "Instagram",
      href: "https://www.instagram.com/zaheed_perfumes/",
      icon: Instagram,
    },
    {
      name: "YouTube",
      href: "https://www.youtube.com/@blogsft.zaheed6238/videos",
      icon: Youtube,
    },
    {
      name: "WhatsApp",
      href: "https://wa.me/918693823006",
      icon: MessageCircle,
    },
  ];

  return (
    <footer
      className="mt-16 border-t pb-24 pt-12 md:pb-12"
      style={{ background: "var(--bg-elevated)", borderColor: "var(--border)" }}
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 md:grid-cols-3">
        <div>
          <img
            src="/images/zaheed-logo-transparent.png"
            alt="Zaheed Perfumes"
            className="mb-4 h-20 w-auto object-contain"
          />
          <p className="max-w-xs text-sm" style={{ color: "var(--text-muted)" }}>
            Arabian inspired luxury perfumes, oudhs, and signature Gift Hampers crafted to define your presence.
          </p>

          {/* Linked Social Icons */}
          <div className="mt-5 flex items-center gap-3">
            {socials.map((s) => {
              const Icon = s.icon;
              return (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.name}
                  title={s.name}
                  className="flex h-10 w-10 items-center justify-center rounded-full border transition-all hover:scale-110 hover:bg-[var(--gold)] hover:text-[var(--btn-text)]"
                  style={{ borderColor: "var(--border-strong)", color: "var(--gold)", background: "var(--bg-card)" }}
                >
                  <Icon className="h-4 w-4" />
                </a>
              );
            })}
          </div>
        </div>

        <div>
          <h4 className="font-serif text-xl" style={{ color: "var(--gold)" }}>
            Mumbai Boutique
          </h4>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Near Sunni Jama Masjid, Bandra Plot,
            <br />
            Jogeshwari East, Mumbai, Maharashtra 400060
          </p>
          <div className="mt-4 flex flex-wrap gap-4 text-xs uppercase tracking-wider" style={{ color: "var(--gold)" }}>
            <Link href="/shop">Shop All</Link>
            <Link href="/discovery-pack">Gift Hamper</Link>
            <Link href="/compare">Compare</Link>
            <Link href="/track">Track Order</Link>
          </div>
          <div className="mt-3 flex flex-wrap gap-3 text-[11px]" style={{ color: "var(--text-muted)" }}>
            <Link href="/policies/privacy" className="hover:underline">Privacy</Link>
            <Link href="/policies/terms" className="hover:underline">Terms</Link>
            <Link href="/policies/shipping" className="hover:underline">Shipping</Link>
            <Link href="/policies/refund" className="hover:underline">Refunds</Link>
          </div>
        </div>

        <div>
          <h4 className="font-serif text-xl" style={{ color: "var(--gold)" }}>
            Contact Us
          </h4>
          <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
            Phone / WhatsApp: +91 86938 23006
            <br />
            Email: zaheedperfumes@gmail.com
          </p>
          <p className="mt-4 text-xs" style={{ color: "var(--text-muted)" }}>
            © {new Date().getFullYear()} Zaheed Perfumes. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
