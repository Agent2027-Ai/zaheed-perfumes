import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendOrderConfirmationEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature") || "";
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET || "";

    if (webhookSecret) {
      const expected = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
      if (expected !== signature) {
        return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
      }
    }

    const event = JSON.parse(rawBody);
    if (event.event === "payment.captured" || event.event === "order.paid") {
      const payment = event.payload?.payment?.entity;
      const rzpOrderId = payment?.order_id || event.payload?.order?.entity?.id;
      const rzpPaymentId = payment?.id;

      if (rzpOrderId) {
        const existing = await prisma.order.findFirst({
          where: { razorpayOrderId: rzpOrderId },
          include: { items: true },
        });
        if (existing && existing.paymentStatus !== "PAID") {
          const updated = await prisma.order.update({
            where: { id: existing.id },
            data: {
              paymentStatus: "PAID",
              orderStatus: existing.orderStatus === "PENDING" ? "CONFIRMED" : existing.orderStatus,
              razorpayPaymentId: rzpPaymentId || existing.razorpayPaymentId,
            },
            include: { items: true },
          });
          await sendOrderConfirmationEmail(updated).catch(() => {});
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Razorpay webhook error:", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
