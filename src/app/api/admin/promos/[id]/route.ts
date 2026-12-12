import { NextResponse } from "next/server";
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
    const data: Record<string, unknown> = {};
    if (body.code !== undefined) data.code = String(body.code).trim().toUpperCase();
    if (body.discountType !== undefined) data.discountType = body.discountType === "FLAT" ? "FLAT" : "PERCENT";
    if (body.discountValue !== undefined) data.discountValue = Math.max(1, Math.round(Number(body.discountValue) || 1));
    if (body.minOrder !== undefined) data.minOrder = Math.max(0, Math.round(Number(body.minOrder) || 0));
    if (body.maxUses !== undefined) data.maxUses = Math.max(1, Math.round(Number(body.maxUses) || 1));
    if (body.usedCount !== undefined) data.usedCount = Math.max(0, Math.round(Number(body.usedCount) || 0));
    if (body.active !== undefined) data.active = Boolean(body.active);

    const promo = await prisma.promoCode.update({ where: { id }, data });
    return NextResponse.json({ promo });
  } catch (err) {
    console.error("Update promo error:", err);
    return NextResponse.json({ error: "Failed to update promo code" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin login required" }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    await prisma.promoCode.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete promo code" }, { status: 500 });
  }
}
