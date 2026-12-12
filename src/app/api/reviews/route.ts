import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const productId = searchParams.get("productId");
  const reviews = await prisma.review.findMany({
    where: {
      approved: true,
      ...(productId ? { productId } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 30,
  });
  return NextResponse.json({ reviews });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const productId = String(body.productId || "");
    const customerName = String(body.customerName || "").trim();
    const city = String(body.city || "Mumbai").trim();
    const comment = String(body.comment || "").trim();
    const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5)));

    if (!productId || !customerName || comment.length < 5) {
      return NextResponse.json({ error: "Please enter your name and a short review." }, { status: 400 });
    }

    const review = await prisma.review.create({
      data: {
        productId,
        customerName,
        city,
        rating,
        comment,
        approved: false, // Admin approves in /admin
      },
    });
    return NextResponse.json({ review, message: "Thank you! Your review has been submitted for approval." }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not submit review" }, { status: 500 });
  }
}
