import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orderNumber = String(searchParams.get("orderNumber") || "").trim().toUpperCase();
  const phone = String(searchParams.get("phone") || "").replace(/\D/g, "").slice(-10);

  if (!orderNumber || phone.length < 10) {
    return NextResponse.json({ error: "Enter your Order ID and 10-digit phone number" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });

  if (!order || order.customerPhone.replace(/\D/g, "").slice(-10) !== phone) {
    return NextResponse.json({ error: "Order not found. Please check your Order ID and phone number." }, { status: 404 });
  }

  return NextResponse.json({
    order: {
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      city: order.city,
      pincode: order.pincode,
      totalAmount: order.totalAmount,
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
      giftWrap: order.giftWrap,
      createdAt: order.createdAt,
      items: order.items,
    },
  });
}
