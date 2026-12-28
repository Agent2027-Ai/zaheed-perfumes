import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin login required" }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const body = await req.json();

    const updateData: Record<string, unknown> = {};
    if (body.title !== undefined) updateData.title = String(body.title).trim();
    if (body.category !== undefined) updateData.category = String(body.category);
    if (body.shortDescription !== undefined) updateData.shortDescription = String(body.shortDescription);
    if (body.description !== undefined) updateData.description = String(body.description);
    if (body.topNotes !== undefined) updateData.topNotes = String(body.topNotes);
    if (body.heartNotes !== undefined) updateData.heartNotes = String(body.heartNotes);
    if (body.baseNotes !== undefined) updateData.baseNotes = String(body.baseNotes);
    if (body.longevity !== undefined) updateData.longevity = String(body.longevity);
    if (body.concentration !== undefined) updateData.concentration = String(body.concentration);
    if (body.featured !== undefined) updateData.featured = Boolean(body.featured);
    if (body.active !== undefined) updateData.active = Boolean(body.active);
    if (Array.isArray(body.images)) {
      updateData.imagesJson = JSON.stringify(body.images.filter(Boolean));
    }

    // If variants array is sent, replace/sync all variants cleanly
    if (Array.isArray(body.variants)) {
      await prisma.productVariant.deleteMany({ where: { productId: id } });
      await prisma.productVariant.createMany({
        data: body.variants.map((v: { label: string; price: number; compareAtPrice?: number | null; stock: number }) => ({
          productId: id,
          label: String(v.label || "50 ml"),
          price: Math.max(0, Math.round(Number(v.price) || 0)),
          compareAtPrice: v.compareAtPrice ? Math.round(Number(v.compareAtPrice)) : null,
          stock: Math.max(0, Math.round(Number(v.stock) || 0)),
        })),
      });
    }

    const updated = await prisma.product.update({
      where: { id },
      data: updateData,
      include: { variants: { orderBy: { price: "asc" } } },
    });

    let images: string[] = [];
    try {
      images = JSON.parse(updated.imagesJson || "[]");
    } catch {
      images = [];
    }

    revalidatePath("/");
    revalidatePath(`/product/${updated.slug}`);
    return NextResponse.json({ product: { ...updated, images } });
  } catch (err) {
    console.error("Update product error:", err);
    return NextResponse.json({ error: "Failed to update fragrance" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin login required" }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    await prisma.product.delete({ where: { id } });
    revalidatePath("/");
    revalidatePath("/product/[slug]", "page");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete fragrance" }, { status: 500 });
  }
}
