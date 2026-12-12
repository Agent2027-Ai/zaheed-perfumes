import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin login required" }, { status: 401 });
  }
  const promos = await prisma.promoCode.findMany({ orderBy: { createdAt: "desc" } });
  const totalUsage = promos.reduce((s, p) => s + p.usedCount, 0);
  return NextResponse.json({ promos, totalUsage });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin login required" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const code = String(body.code || "").trim().toUpperCase().replace(/\s+/g, "");
    if (!code) {
      return NextResponse.json({ error: "Promo code is required" }, { status: 400 });
    }
    const existing = await prisma.promoCode.findUnique({ where: { code } });
    if (existing) {
      return NextResponse.json({ error: `Promo code ${code} already exists` }, { status: 409 });
    }
    const promo = await prisma.promoCode.create({
      data: {
        code,
        discountType: body.discountType === "FLAT" ? "FLAT" : "PERCENT",
        discountValue: Math.max(1, Math.round(Number(body.discountValue) || 10)),
        minOrder: Math.max(0, Math.round(Number(body.minOrder) || 0)),
        maxUses: Math.max(1, Math.round(Number(body.maxUses) || 100)),
        usedCount: Math.max(0, Math.round(Number(body.usedCount) || 0)),
        active: body.active !== false,
      },
    });
    return NextResponse.json({ promo }, { status: 201 });
  } catch (err) {
    console.error("Create promo error:", err);
    return NextResponse.json({ error: "Failed to create promo code" }, { status: 500 });
  }
}
