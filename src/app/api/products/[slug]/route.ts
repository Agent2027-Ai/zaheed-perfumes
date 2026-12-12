import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { variants: { orderBy: { price: "asc" } } },
  });

  if (!product) {
    return NextResponse.json({ error: "Fragrance not found" }, { status: 404 });
  }

  let images: string[] = [];
  try {
    images = JSON.parse(product.imagesJson || "[]");
  } catch {
    images = [];
  }

  return NextResponse.json({ product: { ...product, images } });
}
