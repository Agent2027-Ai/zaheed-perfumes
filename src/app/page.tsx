import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { parseImages } from "@/lib/format";
import { StoreProduct } from "@/components/ProductCard";
import { HeroSlider } from "@/components/HeroSlider";
import { TabbedCatalog } from "@/components/TabbedCatalog";
import { HomeHamperBuilder } from "@/components/HomeHamperBuilder";
import { Reveal } from "@/components/Reveal";
import { FragranceNotesPyramid } from "@/components/FragranceNotesPyramid";
import { Star } from "lucide-react";
import {
  FlaconIcon,
  OudhDropIcon,
  VaultShieldIcon,
  AtelierSealIcon,
} from "@/components/LuxuryIcons";

export const revalidate = 60;

export default async function HomePage() {
  const rawProducts = await prisma.product.findMany({
    where: { active: true },
    include: { variants: { orderBy: { price: "asc" } } },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  const products: StoreProduct[] = rawProducts.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    category: p.category,
    shortDescription: p.shortDescription,
    images: parseImages(p.imagesJson),
    variants: p.variants,
  }));

  const african = products.find((p) => p.slug === "african-oudh") || products[0];
  const africanFull = rawProducts.find((p) => p.slug === "african-oudh") || rawProducts[0];
  const baddie = products.find((p) => p.slug.includes("baddie")) || products[1];
  const rizz = products.find((p) => p.slug.includes("rizz")) || products[2];
  const gift = products.find((p) => p.category === "Gift Set") || products[3];
  const velvet = products.find((p) => p.slug === "velvet-muse") || products[0];

  const heroSlides = [
    {
      eyebrow: "African Oudh",
      headline: "Royally Dark. Richly Sweet.",
      sub: "Discover African Oudh — rare Agarwood layered with golden caramel and creamy vanilla. Crafted for 12-hour projection.",
      ctaLabel: "Shop African Oudh",
      ctaHref: `/product/${african?.slug || "african-oudh"}`,
      secondaryLabel: "Explore All Scents",
      secondaryHref: "/shop",
      priceTag: `African Oudh — Starting ₹${african?.variants[0]?.price ?? 149}`,
      image: african?.images[0] || "/images/zaheed/brand-rbwei5.webp",
      accentImg: velvet?.images[0] || "/images/zaheed/brand-tkb6k.webp",
    },
    {
      eyebrow: "Baddie Boa",
      headline: "Bold Glamour, Bottled in Gold.",
      sub: "Meet Baddie Boa — sparkling clementine and almond blossom melting into sambac jasmine, rose, and warm amber vanilla.",
      ctaLabel: "Shop For Her",
      ctaHref: `/product/${baddie?.slug || "baddie-boa-for-her-zaheed-perfumes"}`,
      secondaryLabel: "View All Women's",
      secondaryHref: "/shop?category=For%20Her",
      priceTag: `Baddie Boa 50ml — ₹${baddie?.variants[0]?.price ?? 599}`,
      image: baddie?.images[0] || "/images/zaheed/brand-npyvxw.webp",
      accentImg: baddie?.images[1] || "/images/zaheed/brand-npyvxw.webp",
    },
    {
      eyebrow: "Luxury Gift Set",
      headline: "The Signature Gift Presentation.",
      sub: "Elevate every celebration with the Zaheed Perfumes Luxury Gift Set — ready to gift, crafted to leave an unforgettable trail.",
      ctaLabel: "Shop Gift Set",
      ctaHref: `/product/${gift?.slug || "gift-set"}`,
      secondaryLabel: "Explore Collection",
      secondaryHref: "/shop",
      priceTag: `Luxury Gift Set — ₹${gift?.variants[0]?.price ?? 799}`,
      image: gift?.images[0] || "/images/zaheed/gift-set-1-a5h1mj.webp",
      accentImg: gift?.images[1] || "/images/zaheed/gift-set-1-a5h1mj.webp",
    },
  ];

  const storyCategories = [
    { label: "Best Sellers", href: "/shop", img: velvet?.images[0] || "/images/zaheed/brand-tkb6k.webp" },
    { label: "For Him", href: "/shop?category=For%20Him", img: rizz?.images[0] || "/images/zaheed/brand-gokymx.webp" },
    { label: "For Her", href: "/shop?category=For%20Her", img: baddie?.images[0] || "/images/zaheed/brand-npyvxw.webp" },
    { label: "Oudh Icons", href: "/shop?q=oud", img: african?.images[0] || "/images/zaheed/brand-rbwei5.webp" },
    { label: "Gift Sets", href: "/shop?category=Gift%20Set", img: gift?.images[0] || "/images/zaheed/gift-set-1-a5h1mj.webp" },
  ];

  const reviews = [
    {
      name: "Imran Qureshi",
      city: "Mumbai",
      scent: "African Oudh 50ml",
      text: "Wore African Oudh to a wedding in Bandra and got 6 compliments in one evening. Lasted effortlessly on my sherwani till the next morning.",
    },
    {
      name: "Sana Merchant",
      city: "Pune",
      scent: "Baddie Boa 50ml",
      text: "The crown bottle looks like a ₹8,000 designer perfume on my vanity! Sweet, classy amber-vanilla dry down that isn't overpowering.",
    },
    {
      name: "Kabir Malhotra",
      city: "New Delhi",
      scent: "Velvet Muse 30ml",
      text: "Ordered the 10ml first to test, came back within a week for the 50ml. Fast prepaid dispatch and super secure packaging.",
    },
    {
      name: "Aisha Siddiqui",
      city: "Hyderabad",
      scent: "Luxury Gift Set",
      text: "Gifted the Zaheed Gift Set to my brother on Eid. He loved every single scent and the presentation box feels truly premium.",
    },
  ];

  return (
    <div className="relative overflow-hidden">
      {/* 1. Instant Social Proof Rating Bar */}
      <div className="border-b py-2.5" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 text-xs sm:px-6">
          <div className="flex items-center gap-2" style={{ color: "var(--text-muted)" }}>
            <span className="inline-flex items-center gap-0.5 text-amber-400" aria-hidden="true">
              <Star className="h-3.5 w-3.5 fill-current" />
              <Star className="h-3.5 w-3.5 fill-current" />
              <Star className="h-3.5 w-3.5 fill-current" />
              <Star className="h-3.5 w-3.5 fill-current" />
              <Star className="h-3.5 w-3.5 fill-current" />
            </span>
            <span>
              <strong style={{ color: "var(--text)" }}>4.9/5</strong> from{" "}
              <strong style={{ color: "var(--text)" }}>4,200+</strong> Mumbai &amp; India Perfume Lovers
            </span>
          </div>
          <div className="flex items-center gap-4 text-[11.5px] font-semibold">
            <span style={{ color: "#34d399" }}>10ml Trials from ₹149</span>
            <span className="hidden sm:inline" style={{ color: "var(--gold)" }}>
              100% Secure Prepaid UPI
            </span>
          </div>
        </div>
      </div>

      {/* 1b. Circular Category Quick-Jump Strip */}
      <div className="border-b py-4" style={{ background: "var(--bg-elevated)", borderColor: "var(--border)" }}>
        <div className="mx-auto flex max-w-7xl items-center justify-start gap-6 overflow-x-auto px-4 sm:justify-center sm:gap-10 sm:px-6">
          {storyCategories.map((cat) => (
            <Link key={cat.label} href={cat.href} className="group flex shrink-0 flex-col items-center gap-2">
              <div
                className="h-14 w-14 overflow-hidden rounded-full border p-0.5 transition-colors duration-300 group-hover:border-[var(--gold)] sm:h-16 sm:w-16"
                style={{ borderColor: "var(--border-strong)", background: "#f5f2ec" }}
              >
                <img
                  src={cat.img}
                  alt={cat.label}
                  className="h-full w-full rounded-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <span className="text-[11px] font-medium transition-colors group-hover:text-[var(--gold)]" style={{ color: "var(--text-muted)" }}>
                {cat.label}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* 2. Collection Opens First (Immediately Above the Fold) */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-7 text-center">
          <h1
            className="font-serif text-3xl font-normal tracking-[-0.015em] sm:text-[43px] sm:leading-[1.12]"
            style={{ color: "var(--text)" }}
          >
            Zaheed Signature Collection
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm" style={{ color: "var(--text-muted)" }}>
            Arabian-inspired extrait fragrances crafted in Mumbai. Tap 10ml, 30ml, or 50ml on any card to preview the bottle and price.
          </p>
        </div>

        <TabbedCatalog products={products} />

        {/* Interactive 3x10ml Gift Hamper Builder (Impulse Conversion Booster) */}
        <HomeHamperBuilder products={products} />

        {/* Editorial 2-Column African Oudh Spotlight + Scent Quiz */}
        {african && (
          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div
              className="lux-card grid grid-cols-1 overflow-hidden rounded-2xl sm:grid-cols-12 lg:col-span-8"
              style={{ borderColor: "var(--border-strong)" }}
            >
              <div className="relative min-h-[220px] sm:col-span-5" style={{ background: "var(--bg-subtle)" }}>
                <img
                  src={african.images[0] || "/images/zaheed/brand-rbwei5.webp"}
                  alt={african.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <span
                  className="absolute left-3 top-3 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
                  style={{ background: "rgba(10,10,13,0.88)", color: "var(--gold)", borderColor: "var(--border-strong)" }}
                >
                  #1 Best Seller · 12h+
                </span>
              </div>
              <div className="flex flex-col justify-center p-6 sm:col-span-7">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: "var(--gold)" }}>
                  Oudh Icons · 1,100+ Bottles Sold
                </span>
                <h2 className="mt-1 font-serif text-2xl sm:text-3xl" style={{ color: "var(--text)" }}>
                  {african.title}
                </h2>
                <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                  <span className="rounded-full border px-2.5 py-0.5" style={{ borderColor: "var(--border)", background: "var(--bg-subtle)" }}>
                    Strong Projection
                  </span>
                  <span className="rounded-full border px-2.5 py-0.5" style={{ borderColor: "var(--border)", background: "var(--bg-subtle)" }}>
                    Evening / Festive
                  </span>
                  <span className="rounded-full border px-2.5 py-0.5" style={{ borderColor: "var(--border)", background: "var(--bg-subtle)" }}>
                    12h+ Extrait
                  </span>
                </div>
                <p className="mt-3 text-xs leading-relaxed sm:text-sm" style={{ color: "var(--text-muted)" }}>
                  Dark Agarwood &amp; Rosewood melted into golden Caramel and creamy Vanilla. The signature scent that draws compliments across the room.
                </p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <Link href={`/product/${african.slug}`} className="btn-gold rounded-xl px-5 py-2.5 text-xs font-bold">
                    Shop African Oudh
                  </Link>
                  <Link href="/shop?q=oud" className="btn-outline-gold rounded-xl px-4 py-2.5 text-xs">
                    All Oudh Icons
                  </Link>
                </div>
              </div>
            </div>

            <Link
              href="/scent-finder"
              className="lux-card lux-card-interactive flex flex-col justify-between rounded-2xl p-6 lg:col-span-4"
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: "var(--gold)" }}>
                  30-Second Match
                </span>
                <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl" style={{ color: "var(--text)" }}>
                  Find Your Signature Scent
                </h2>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  Unsure whether to pick Oudh, Gourmand, or Fresh? Answer 3 quick questions for an instant match.
                </p>
              </div>
              <span className="btn-outline-gold mt-6 w-full rounded-xl py-3 text-center text-xs">Take Scent Quiz</span>
            </Link>
          </div>
        )}
      </section>

      {/* 3. Prepaid Confidence & Risk-Reversal Strip (100% Prepaid Razorpay — No COD) */}
      <section className="border-y py-8" style={{ background: "var(--bg-elevated)", borderColor: "var(--border)" }}>
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 sm:px-6 lg:grid-cols-4">
          {[
            { icon: FlaconIcon, title: "10ml Trial First (₹149)", sub: "Low-risk entry before 50ml" },
            { icon: OudhDropIcon, title: "WhatsApp Dispatch Video", sub: "Live tracking from Mumbai" },
            { icon: VaultShieldIcon, title: "Zero-Leakage Guarantee", sub: "Free damage replacement" },
            { icon: AtelierSealIcon, title: "100% Secure Prepaid UPI", sub: "Razorpay GPay / PhonePe" },
          ].map((usp) => {
            const Icon = usp.icon;
            return (
              <div key={usp.title} className="flex items-center gap-3.5">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border"
                  style={{ borderColor: "var(--border-strong)", color: "var(--gold)", background: "var(--bg-card)" }}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <div className="text-sm font-semibold" style={{ color: "var(--text)" }}>
                    {usp.title}
                  </div>
                  <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {usp.sub}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Editorial Featured Showcase Slider */}
      <HeroSlider slides={heroSlides} />

      {/* 5. Luxury Gift Set Spotlight */}
      {gift && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
          <Reveal>
            <div className="lux-card grid grid-cols-1 items-center gap-8 overflow-hidden rounded-2xl p-6 sm:p-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <h2 className="font-serif text-3xl font-light tracking-[-0.02em] sm:text-5xl" style={{ color: "var(--text)" }}>
                  The Zaheed Luxury Gift Set
                </h2>
                <p className="mt-4 max-w-[54ch] text-sm leading-relaxed sm:text-base" style={{ color: "var(--text-muted)" }}>
                  Designed for Eid, weddings, anniversaries, and memorable gifting. Experience our signature Arabian
                  fragrances presented in a collector’s box. Apply code{" "}
                  <strong style={{ color: "var(--gold)" }}>ZAHEED10</strong> at checkout for 10% off.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link href={`/product/${gift.slug}`} className="btn-gold px-7 py-3.5 text-xs">
                    Shop Gift Set — ₹{gift.variants[0]?.price ?? 799}
                  </Link>
                  <Link href="/shop" className="btn-outline-gold px-6 py-3.5 text-xs">
                    Browse All Scents
                  </Link>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 lg:col-span-6">
                {(gift.images.length >= 2 ? gift.images.slice(0, 2) : [gift.images[0], african?.images[0]]).map(
                  (src, idx) => (
                    <div key={idx} className="studio-frame overflow-hidden rounded-xl">
                      <img
                        src={src || "/images/zaheed/gift-set-1-a5h1mj.webp"}
                        alt="Zaheed Luxury Gift Set"
                        loading="lazy"
                        className="aspect-square w-full object-cover"
                      />
                    </div>
                  )
                )}
              </div>
            </div>
          </Reveal>
        </section>
      )}

      {/* 6. Brand Story & Fragrance Notes Pyramid */}
      {africanFull && (
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
          <Reveal>
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h2 className="font-serif text-3xl font-light tracking-[-0.02em] sm:text-4xl" style={{ color: "var(--text)" }}>
                  Crafted Notes That Evolve All Day
                </h2>
                <p className="mt-4 max-w-[50ch] text-sm leading-relaxed sm:text-base" style={{ color: "var(--text-muted)" }}>
                  Every Zaheed Perfumes bottle is built in three olfactive layers — a commanding opening, an opulent
                  heart, and a deep resinous dry-down formulated to thrive in Indian climates.
                </p>
                <Link
                  href={`/product/${africanFull.slug}`}
                  className="btn-outline-gold mt-7 px-6 py-3 text-xs"
                >
                  Explore {africanFull.title}
                </Link>
              </div>
              <div className="lg:col-span-7">
                <FragranceNotesPyramid
                  topNotes={africanFull.topNotes}
                  heartNotes={africanFull.heartNotes}
                  baseNotes={africanFull.baseNotes}
                  longevity={africanFull.longevity}
                  concentration={africanFull.concentration}
                />
              </div>
            </div>
          </Reveal>
        </section>
      )}

      {/* 7. Verified Customer Reviews */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <Reveal>
          <div className="mb-8 flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
            <h2 className="font-serif text-3xl font-light tracking-[-0.02em] sm:text-4xl" style={{ color: "var(--text)" }}>
              Verified Fragrance Reviews
            </h2>
            <div className="flex items-center gap-2 text-sm" style={{ color: "var(--text-muted)" }}>
              <div className="flex gap-0.5" style={{ color: "var(--gold)" }} aria-label="4.9 out of 5 stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                ))}
              </div>
              <span className="tabular-nums font-semibold" style={{ color: "var(--text)" }}>4.9</span>
              <span>across India</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {reviews.map((r) => (
              <blockquote key={r.name} className="lux-card flex flex-col justify-between rounded-xl p-5">
                <div>
                  <div className="mb-3 flex gap-0.5" style={{ color: "var(--gold)" }} aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    “{r.text}”
                  </p>
                </div>
                <footer className="mt-5 border-t pt-3.5" style={{ borderColor: "var(--border)" }}>
                  <div className="text-sm font-semibold" style={{ color: "var(--text)" }}>
                    {r.name}
                  </div>
                  <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {r.city} — {r.scent}
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </Reveal>
      </section>

      {/* 8. VIP Promo & Mumbai Boutique Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
        <Reveal>
          <div className="lux-card grid grid-cols-1 items-center gap-6 rounded-2xl p-8 md:grid-cols-12">
            <div className="md:col-span-8">
                <h2 className="font-serif text-2xl font-light sm:text-3xl" style={{ color: "var(--text)" }}>
                Get 10% Off Your Prepaid Order with Code <span className="font-mono text-xl font-medium tracking-wider sm:text-2xl" style={{ color: "var(--gold)" }}>ZAHEED10</span>
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                Visit our Mumbai flagship near Sunni Jama Masjid, Bandra Plot, Jogeshwari East, Mumbai 400060. Contact Us:{" "}
                <a href="tel:+918693823006" className="font-semibold underline" style={{ color: "var(--gold)" }}>
                  +91 86938 23006
                </a>
              </p>
            </div>
            <div className="flex md:col-span-4 md:justify-end">
              <Link href="/shop" className="btn-gold px-7 py-3.5 text-xs">
                Shop Collection
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
