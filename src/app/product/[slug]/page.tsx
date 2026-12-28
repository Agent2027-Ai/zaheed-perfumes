import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const revalidate = 60;

export async function generateStaticParams() {
  const products = await prisma.product.findMany({
    where: { active: true },
    select: { slug: true },
  });
  return products.map((p: { slug: string }) => ({ slug: p.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { variants: { orderBy: { price: "asc" } } },
  });
  if (!product) return { title: "Zaheed Perfumes" };

  let images: string[] = [];
  try {
    images = JSON.parse(product.imagesJson || "[]");
  } catch {
    images = [];
  }
  const minPrice = product.variants[0]?.price ?? 149;
  const title = `${product.title} — Starting ₹${minPrice} | Zaheed Perfumes`;
  const description = product.shortDescription || `Discover ${product.title} by Zaheed Perfumes Mumbai.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: images[0] ? [{ url: images[0], alt: product.title }] : [],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: images[0] ? [images[0]] : [],
    },
  };
}

export default async function ProductPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      variants: { orderBy: { price: "asc" } },
      reviews: { where: { approved: true }, orderBy: { createdAt: "desc" } },
    },
  });

  if (!product) notFound();

  // Pick a complementary Arabian Scent Layering partner
  const allOthers = await prisma.product.findMany({
    where: { active: true, id: { not: product.id }, category: { not: "Gift Set" } },
    include: { variants: { orderBy: { price: "asc" } } },
    take: 4,
  });
  const partnerRaw =
    allOthers.find((p) => p.slug === "velvet-muse" || p.slug === "african-oudh") || allOthers[0] || null;

  const parseImgs = (raw: string) => {
    try {
      return JSON.parse(raw || "[]") as string[];
    } catch {
      return [];
    }
  };

  const layeringPartner = partnerRaw
    ? {
        id: partnerRaw.id,
        slug: partnerRaw.slug,
        title: partnerRaw.title,
        category: partnerRaw.category,
        images: parseImgs(partnerRaw.imagesJson),
        variants: partnerRaw.variants,
      }
    : null;

  const parsedImgs = parseImgs(product.imagesJson);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.shortDescription || product.description,
    image: parsedImgs,
    brand: { "@type": "Brand", name: "Zaheed Perfumes" },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "INR",
      lowPrice: product.variants[0]?.price ?? 149,
      highPrice: product.variants[product.variants.length - 1]?.price ?? 599,
      availability: product.variants.some((v) => v.stock > 0)
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductDetailClient
        product={{ ...product, images: parsedImgs }}
        layeringPartner={layeringPartner}
        initialReviews={product.reviews.map((r) => ({
          id: r.id,
          customerName: r.customerName,
          city: r.city,
          rating: r.rating,
          comment: r.comment,
          createdAt: r.createdAt.toISOString(),
        }))}
      />
    </>
  );
}
