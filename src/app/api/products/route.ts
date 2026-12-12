import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseImages } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const q = searchParams.get("q")?.trim().toLowerCase();

  const products = await prisma.product.findMany({
    where: {
      active: true,
      ...(category && category !== "ALL" ? { category } : {}),
    },
    include: { variants: { orderBy: { price: "asc" } } },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  const formatted = products
    .map((p) => {
      const images = parseImages(p.imagesJson);
      const prices = p.variants.map((v) => v.price);
      const minPrice = prices.length ? Math.min(...prices) : 0;
      const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);
      return { ...p, images, minPrice, totalStock };
    })
    .filter((p) => {
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.topNotes.toLowerCase().includes(q) ||
        p.heartNotes.toLowerCase().includes(q) ||
        p.baseNotes.toLowerCase().includes(q)
      );
    });

  return NextResponse.json({ products: formatted });
}
