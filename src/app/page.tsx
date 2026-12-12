import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { parseImages } from "@/lib/format";
import { StoreProduct } from "@/components/ProductCard";
import { HeroSlider } from "@/components/HeroSlider";
import { TabbedCatalog } from "@/components/TabbedCatalog";
import { Reveal } from "@/components/Reveal";
import { FragranceNotesPyramid } from "@/components/FragranceNotesPyramid";
import { Award, ShieldCheck, Sparkles, Lock, Star, Gift } from "lucide-react";

export const dynamic = "force-dynamic";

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
      eyebrow: "Arabian Haute Parfumerie • Mumbai",
      headline: "Royally Dark. Richly Sweet.",
      sub: "Discover African Oudh — rare Agarwood layered with golden caramel and creamy vanilla. Crafted for 12-hour projection.",
      ctaLabel: "Shop African Oudh",
      ctaHref: `/product/${african?.slug || "african-oudh"}`,
      secondaryLabel: "Explore All Scents",
      secondaryHref: "/shop",
      priceTag: `African Oudh • Starting ₹${african?.variants[0]?.price ?? 149}`,
      image: african?.images[0] || "/images/zaheed/brand-rbwei5.webp",
      accentImg: velvet?.images[0] || "/images/zaheed/brand-tkb6k.webp",
    },
    {
      eyebrow: "For Her • Statement Glamour",
      headline: "Bold Glamour, Bottled in Gold.",
      sub: "Meet Baddie Boa — sparkling clementine and almond blossom melting into sambac jasmine, rose, and warm amber vanilla.",
      ctaLabel: "Shop For Her",
      ctaHref: `/product/${baddie?.slug || "baddie-boa-for-her-zaheed-perfumes"}`,
      secondaryLabel: "View All Women's",
      secondaryHref: "/shop?category=For%20Her",
      priceTag: `Baddie Boa 50ml • ₹${baddie?.variants[0]?.price ?? 599}`,
      image: baddie?.images[0] || "/images/zaheed/brand-npyvxw.webp",
      accentImg: baddie?.images[1] || "/images/zaheed/brand-npyvxw.webp",
    },
    {
      eyebrow: "Curated Luxury Gifting",
      headline: "The Signature Gift Presentation.",
      sub: "Elevate every celebration with the Zaheed Perfumes Luxury Gift Set — ready to gift, crafted to leave an unforgettable trail.",
      ctaLabel: "Shop Gift Set",
      ctaHref: `/product/${gift?.slug || "gift-set"}`,
      secondaryLabel: "Explore Collection",
      secondaryHref: "/shop",
      priceTag: `Luxury Gift Set • ₹${gift?.variants[0]?.price ?? 799}`,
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
      {/* ==================== 1. STORY-STYLE CIRCULAR CATEGORY BAR ==================== */}
      <div className="border-b py-4" style={{ background: "var(--bg-elevated)", borderColor: "var(--border)" }}>
        <div className="mx-auto flex max-w-7xl items-center justify-start gap-5 overflow-x-auto px-4 sm:justify-center sm:gap-9 sm:px-6">
          {storyCategories.map((cat) => (
            <Link key={cat.label} href={cat.href} className="group flex shrink-0 flex-col items-center gap-2">
              <div
                className="h-14 w-14 overflow-hidden rounded-full border p-0.5 transition-transform duration-300 group-hover:scale-105 sm:h-16 sm:w-16"
                style={{ borderColor: "var(--border-strong)", background: "#ffffff" }}
              >
                <img
                  src={cat.img}
                  alt={cat.label}
                  className="h-full w-full rounded-full object-cover"
                />
              </div>
              <span
                className="text-[10px] font-medium uppercase tracking-[0.14em]"
                style={{ color: "var(--text-muted)" }}
              >
                {cat.label}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* ==================== 2. COLLECTION OPENS FIRST (IMMEDIATELY ABOVE THE FOLD) ==================== */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-8 text-center">
          <span className="text-[10px] font-medium uppercase tracking-[0.28em]" style={{ color: "var(--gold)" }}>
            Arabian Haute Parfumerie • Mumbai
          </span>
          <h1 className="mt-2 font-serif text-3xl font-light sm:text-[43px] sm:leading-[1.12]" style={{ color: "var(--text)" }}>
            Zaheed Signature Collection
          </h1>
        </div>

        <TabbedCatalog products={products} />

        {/* Editorial Feature Strip: Gift Hamper + Fragrance Consultation */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          <Link
            href="/discovery-pack"
            className="lux-card lux-card-interactive flex items-center justify-between gap-4 p-7"
          >
            <div>
              <span className="text-[10px] font-medium uppercase tracking-[0.22em]" style={{ color: "var(--gold)" }}>
                Discovery Selection
              </span>
              <h3 className="mt-1.5 font-serif text-2xl font-normal sm:text-3xl" style={{ color: "var(--text)" }}>
                Build Your Gift Hamper
              </h3>
              <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                Select any three 10ml sprays for ₹399.
              </p>
            </div>
            <span className="btn-gold shrink-0 px-5 py-3 text-[10px]">Explore</span>
          </Link>

          <Link
            href="/scent-finder"
            className="lux-card lux-card-interactive flex items-center justify-between gap-4 p-7"
          >
            <div>
              <span className="text-[10px] font-medium uppercase tracking-[0.22em]" style={{ color: "var(--gold)" }}>
                Fragrance Consultation
              </span>
              <h3 className="mt-1.5 font-serif text-2xl font-normal sm:text-3xl" style={{ color: "var(--text)" }}>
                Find Your Signature Scent
              </h3>
              <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                Three brief questions for a tailored match.
              </p>
            </div>
            <span className="btn-outline-gold shrink-0 px-5 py-3 text-[10px]">Begin</span>
          </Link>
        </div>
      </section>

      {/* ==================== 3. 4-ICON TRUST & USP STRIP (100% PREPAID RAZORPAY — NO COD) ==================== */}
      <section className="border-y py-6" style={{ background: "var(--bg-elevated)", borderColor: "var(--border)" }}>
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 sm:px-6 lg:grid-cols-4">
          {[
            { icon: Award, title: "12 Hr+ Longevity", sub: "High-oil Extrait blends" },
            { icon: Sparkles, title: "Skin-Safe & Vegan", sub: "Derma-tested Arabian oils" },
            { icon: Lock, title: "100% Secure Prepaid", sub: "Instant Razorpay UPI & Cards" },
            { icon: ShieldCheck, title: "Mumbai Craftsmanship", sub: "Direct from Jogeshwari East" },
          ].map((usp) => {
            const Icon = usp.icon;
            return (
              <div key={usp.title} className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border"
                  style={{ borderColor: "var(--border-strong)", color: "var(--gold)", background: "var(--bg-card)" }}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-bold sm:text-sm" style={{ color: "var(--gold)" }}>
                    {usp.title}
                  </div>
                  <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {usp.sub}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ==================== 4. CINEMATIC FEATURED HERO SLIDER ==================== */}
      <HeroSlider slides={heroSlides} />

      {/* ==================== 5. LUXURY GIFT SET PROMO SPOTLIGHT ==================== */}
      {gift && (
        <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
          <Reveal>
            <div
              className="lux-card grid grid-cols-1 items-center gap-8 overflow-hidden rounded-3xl p-6 sm:p-10 lg:grid-cols-12"
              style={{ borderColor: "var(--border-strong)" }}
            >
              <div className="lg:col-span-6">
                <div
                  className="mb-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em]"
                  style={{ borderColor: "var(--border-strong)", color: "var(--gold)" }}
                >
                  <Gift className="h-3.5 w-3.5" /> Exclusive Presentation Box
                </div>
                <h2 className="font-serif text-4xl sm:text-5xl gold-text">
                  The Zaheed Luxury Gift Set
                </h2>
                <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  Perfect for Eid, weddings, anniversaries, and unforgettable gifting. Experience our signature Arabian
                  fragrances presented in a royal collector’s box. Use code{" "}
                  <strong style={{ color: "var(--gold)" }}>ZAHEED10</strong> at checkout for 10% off.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <Link href={`/product/${gift.slug}`} className="btn-gold rounded-lg px-7 py-3.5 text-xs">
                    Shop Gift Set — ₹{gift.variants[0]?.price ?? 799}
                  </Link>
                  <Link href="/shop" className="btn-outline-gold rounded-lg px-6 py-3.5 text-xs">
                    Browse All Scents
                  </Link>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 lg:col-span-6">
                {(gift.images.length >= 2 ? gift.images.slice(0, 2) : [gift.images[0], african?.images[0]]).map(
                  (src, idx) => (
                    <img
                      key={idx}
                      src={src || "/images/zaheed/gift-set-1-a5h1mj.webp"}
                      alt="Zaheed Luxury Gift Set"
                      className="aspect-square w-full rounded-2xl border object-cover"
                      style={{ borderColor: "var(--border-strong)" }}
                    />
                  )
                )}
              </div>
            </div>
          </Reveal>
        </section>
      )}

      {/* ==================== 6. BRAND STORY & LIVE FRAGRANCE NOTES PYRAMID ==================== */}
      {africanFull && (
        <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
          <Reveal>
            <div
              className="lux-card grid grid-cols-1 items-center gap-8 rounded-3xl p-6 sm:p-10 lg:grid-cols-12"
              style={{ borderColor: "var(--border-strong)" }}
            >
              <div className="lg:col-span-5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.26em]" style={{ color: "var(--gold)" }}>
                  The Art of Arabian Perfumery
                </span>
                <h2 className="mt-2 font-serif text-4xl gold-text">
                  Crafted Notes That Evolve All Day
                </h2>
                <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  Every Zaheed Perfumes bottle is built in three olfactive layers — a commanding opening, an opulent
                  heart, and a deep resinous dry-down designed to thrive in Indian climates.
                </p>
                <Link
                  href={`/product/${africanFull.slug}`}
                  className="btn-outline-gold mt-6 inline-block rounded-lg px-6 py-3 text-xs"
                >
                  Explore {africanFull.title} →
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

      {/* ==================== 7. VERIFIED CUSTOMER REVIEWS ==================== */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
        <Reveal>
          <div className="mb-8 text-center">
            <span className="text-[11px] font-semibold uppercase tracking-[0.28em]" style={{ color: "var(--gold)" }}>
              Loved Across India • ★ 4.9 Average
            </span>
            <h2 className="mt-1 font-serif text-4xl sm:text-5xl gold-text">Verified Fragrance Reviews</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {reviews.map((r) => (
              <div key={r.name} className="lux-card flex flex-col justify-between rounded-2xl p-5">
                <div>
                  <div className="mb-3 flex gap-1" style={{ color: "var(--gold)" }}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    “{r.text}”
                  </p>
                </div>
                <div className="mt-4 border-t pt-3" style={{ borderColor: "var(--border)" }}>
                  <div className="text-sm font-semibold" style={{ color: "var(--gold)" }}>
                    {r.name} • {r.city}
                  </div>
                  <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    Verified Buyer — {r.scent}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ==================== 8. VIP PROMO & MUMBAI BOUTIQUE BANNER ==================== */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
        <Reveal>
          <div
            className="lux-card grid grid-cols-1 items-center gap-6 rounded-2xl p-8 md:grid-cols-12"
            style={{ borderColor: "var(--border-strong)" }}
          >
            <div className="md:col-span-8">
              <span className="text-[11px] font-semibold uppercase tracking-[0.26em]" style={{ color: "var(--gold)" }}>
                Jogeshwari East Flagship • Online Exclusive Offer
              </span>
              <h3 className="mt-1 font-serif text-3xl gold-text">
                Get 10% Off Your Prepaid Order — Code ZAHEED10
              </h3>
              <p className="mt-2 text-xs sm:text-sm" style={{ color: "var(--text-muted)" }}>
                Visit us Near Sunni Jama Masjid, Bandra Plot, Jogeshwari East, Mumbai 400060 • Contact Us:{" "}
                <strong style={{ color: "var(--gold)" }}>+91 86938 23006</strong>
              </p>
            </div>
            <div className="flex md:col-span-4 md:justify-end">
              <Link href="/shop" className="btn-gold rounded-lg px-7 py-3.5 text-xs">
                Shop Collection Now
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
