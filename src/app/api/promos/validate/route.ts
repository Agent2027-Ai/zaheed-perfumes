import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { code, subtotal } = await req.json();
    const clean = String(code || "").trim().toUpperCase();
    if (!clean) return NextResponse.json({ error: "Enter a promo code" }, { status: 400 });

    const promo = await prisma.promoCode.findUnique({ where: { code: clean } });
    if (!promo || !promo.active) {
      return NextResponse.json({ error: "Invalid or inactive promo code" }, { status: 404 });
    }
    if (promo.usedCount >= promo.maxUses) {
      return NextResponse.json({ error: "This promo code has reached its usage limit" }, { status: 400 });
    }
    const sub = Number(subtotal) || 0;
    if (sub < promo.minOrder) {
      return NextResponse.json(
        { error: `Minimum order of ₹${promo.minOrder} required for ${promo.code}` },
        { status: 400 }
      );
    }

    const discountAmount =
      promo.discountType === "FLAT"
        ? Math.min(sub, promo.discountValue)
        : Math.round((sub * promo.discountValue) / 100);

    return NextResponse.json({
      valid: true,
      code: promo.code,
      discountType: promo.discountType,
      discountValue: promo.discountValue,
      discountAmount,
    });
  } catch {
    return NextResponse.json({ error: "Failed to validate promo code" }, { status: 500 });
  }
}
