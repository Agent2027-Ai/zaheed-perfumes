import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

function slugify(str: string) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin login required" }, { status: 401 });
  }
  const products = await prisma.product.findMany({
    include: { variants: { orderBy: { price: "asc" } } },
    orderBy: { createdAt: "desc" },
  });

  const formatted = products.map((p) => {
    let images: string[] = [];
    try {
      images = JSON.parse(p.imagesJson || "[]");
    } catch {
      images = [];
    }
    return { ...p, images };
  });

  return NextResponse.json({ products: formatted });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin login required" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "Fragrance title is required" }, { status: 400 });
    }

    let slug = slugify(body.slug || title);
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (existing) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;

    const variantsInput = Array.isArray(body.variants) && body.variants.length > 0
      ? body.variants
      : [{ label: "50 ml", price: 599, compareAtPrice: 699, stock: 20 }];

    const images = Array.isArray(body.images) ? body.images.filter(Boolean) : [];

    const created = await prisma.product.create({
      data: {
        slug,
        title,
        category: String(body.category || "For Him"),
        shortDescription: String(body.shortDescription || ""),
        description: String(body.description || ""),
        topNotes: String(body.topNotes || ""),
        heartNotes: String(body.heartNotes || ""),
        baseNotes: String(body.baseNotes || ""),
        longevity: String(body.longevity || "8–12 Hours"),
        concentration: String(body.concentration || "Extrait de Parfum"),
        imagesJson: JSON.stringify(images),
        featured: Boolean(body.featured),
        active: body.active !== false,
        variants: {
          create: variantsInput.map((v: { label: string; price: number; compareAtPrice?: number | null; stock: number }) => ({
            label: String(v.label || "50 ml"),
            price: Math.max(0, Math.round(Number(v.price) || 0)),
            compareAtPrice: v.compareAtPrice ? Math.round(Number(v.compareAtPrice)) : null,
            stock: Math.max(0, Math.round(Number(v.stock) || 0)),
          })),
        },
      },
      include: { variants: true },
    });

    revalidatePath("/");
    revalidatePath(`/product/${created.slug}`);
    return NextResponse.json({ product: { ...created, images } }, { status: 201 });
  } catch (err) {
    console.error("Create product error:", err);
    return NextResponse.json({ error: "Failed to create fragrance" }, { status: 500 });
  }
}
