import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendOrderConfirmationEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature, sandbox } = await req.json();

    if (!sandbox) {
      const secret = process.env.RAZORPAY_KEY_SECRET || "";
      const expected = crypto
        .createHmac("sha256", secret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest("hex");
      if (expected !== razorpaySignature) {
        return NextResponse.json({ error: "Invalid Razorpay payment signature" }, { status: 400 });
      }
    }

    const order = await prisma.order.update({
      where: { id: orderId },
      data: {
        paymentStatus: "PAID",
        orderStatus: "CONFIRMED",
        razorpayPaymentId: razorpayPaymentId || `pay_sandbox_${Date.now()}`,
      },
      include: { items: true },
    });

    // Send branded order confirmation email to customer & Zaheed Perfumes
    await sendOrderConfirmationEmail(order).catch(() => {});

    return NextResponse.json({ ok: true, order });
  } catch (err) {
    console.error("Verify razorpay error:", err);
    return NextResponse.json({ error: "Payment verification failed" }, { status: 500 });
  }
}
