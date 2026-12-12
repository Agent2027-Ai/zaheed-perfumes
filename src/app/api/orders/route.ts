import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { parseImages, calculateBundleRewards } from "@/lib/format";

export const dynamic = "force-dynamic";

interface CartItemInput {
  productId: string;
  variantId?: string;
  variantName: string;
  quantity: number;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const user = await getSessionUser();

    const customerName = String(body.customerName || "").trim();
    const customerEmail = String(body.customerEmail || "").trim();
    const customerPhone = String(body.customerPhone || "").replace(/\D/g, "").slice(0, 10);
    const shippingAddress = String(body.shippingAddress || "").trim();
    const city = String(body.city || "Mumbai").trim();
    const pincode = String(body.pincode || "").replace(/\D/g, "").slice(0, 6);
    const paymentMethod = "RAZORPAY";
    const giftWrap = Boolean(body.giftWrap);
    const giftMessage = body.giftMessage ? String(body.giftMessage).trim().slice(0, 240) : null;
    const items: CartItemInput[] = Array.isArray(body.items) ? body.items : [];

    if (!customerName || customerPhone.length < 10 || pincode.length !== 6 || !shippingAddress || items.length === 0) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit phone number, 6-digit pincode, and shipping address." },
        { status: 400 }
      );
    }

    // Verify products, prices & stock from live DB
    let subtotal = 0;
    const resolvedItems: {
      productId: string;
      variantId: string | null;
      productName: string;
      variantName: string;
      image: string;
      unitPrice: number;
      quantity: number;
    }[] = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        include: { variants: true },
      });
      if (!product) {
        return NextResponse.json({ error: "One of the fragrances in your bag is no longer available." }, { status: 400 });
      }
      const variant =
        product.variants.find((v) => v.id === item.variantId) ||
        product.variants.find((v) => v.label === item.variantName) ||
        product.variants[0];
      if (!variant) {
        return NextResponse.json({ error: `Variant unavailable for ${product.title}` }, { status: 400 });
      }
      const qty = Math.max(1, Math.round(Number(item.quantity) || 1));
      if (variant.stock < qty) {
        return NextResponse.json(
          { error: `Only ${variant.stock} left in stock for ${product.title} (${variant.label})` },
          { status: 400 }
        );
      }
      const imgs = parseImages(product.imagesJson);
      subtotal += variant.price * qty;
      resolvedItems.push({
        productId: product.id,
        variantId: variant.id,
        productName: product.title,
        variantName: variant.label,
        image: imgs[0] || "",
        unitPrice: variant.price,
        quantity: qty,
      });
    }

    // Validate promo code if provided
    let discountAmount = 0;
    let appliedPromoCode: string | null = null;
    if (body.promoCode) {
      const code = String(body.promoCode).trim().toUpperCase();
      const promo = await prisma.promoCode.findUnique({ where: { code } });
      if (promo && promo.active && promo.usedCount < promo.maxUses && subtotal >= promo.minOrder) {
        discountAmount =
          promo.discountType === "FLAT"
            ? Math.min(subtotal, promo.discountValue)
            : Math.round((subtotal * promo.discountValue) / 100);
        appliedPromoCode = promo.code;
        await prisma.promoCode.update({
          where: { id: promo.id },
          data: { usedCount: { increment: 1 } },
        });
      }
    }

    const { bundleDiscount } = calculateBundleRewards(
      resolvedItems.map((ri) => ({ variantName: ri.variantName, price: ri.unitPrice, quantity: ri.quantity }))
    );

    const totalDiscount = discountAmount + bundleDiscount;
    const afterDiscount = Math.max(0, subtotal - totalDiscount);
    const shippingFee = afterDiscount >= 499 ? 0 : 49;
    const giftWrapFee = giftWrap ? 49 : 0;
    const totalAmount = afterDiscount + shippingFee + giftWrapFee;

    // Decrement variant stock in DB immediately
    for (const ri of resolvedItems) {
      if (ri.variantId) {
        await prisma.productVariant.update({
          where: { id: ri.variantId },
          data: { stock: { decrement: ri.quantity } },
        });
      }
    }

    const orderNumber = `ZP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    // Create Razorpay order if live keys configured, else sandbox demo order id
    let razorpayOrderId: string | null = null;
    let razorpayKeyId = process.env.RAZORPAY_KEY_ID || "";
    const razorpaySecret = process.env.RAZORPAY_KEY_SECRET || "";
    let isSandboxRazorpay = true;

    if (paymentMethod === "RAZORPAY") {
      if (razorpayKeyId && razorpaySecret) {
        const auth = Buffer.from(`${razorpayKeyId}:${razorpaySecret}`).toString("base64");
        const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
          method: "POST",
          headers: {
            Authorization: `Basic ${auth}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount: totalAmount * 100, // paise
            currency: "INR",
            receipt: orderNumber,
          }),
        });
        if (rzpRes.ok) {
          const rzpData = await rzpRes.json();
          razorpayOrderId = rzpData.id;
          isSandboxRazorpay = false;
        }
      }
      if (!razorpayOrderId) {
        razorpayOrderId = `order_sandbox_${crypto.randomBytes(6).toString("hex")}`;
        isSandboxRazorpay = true;
      }
    }

    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: user?.id || null,
        customerName,
        customerEmail: customerEmail || user?.email || "guest@zaheedperfumes.com",
        customerPhone,
        shippingAddress,
        city,
        pincode,
        subtotal,
        discountAmount: totalDiscount,
        shippingFee,
        giftWrap,
        giftMessage,
        totalAmount,
        promoCode: appliedPromoCode,
        paymentMethod,
        paymentStatus: "PENDING",
        orderStatus: "PENDING",
        razorpayOrderId,
        items: {
          create: resolvedItems.map((ri) => ({
            productId: ri.productId,
            productName: ri.productName,
            variantName: ri.variantName,
            image: ri.image,
            unitPrice: ri.unitPrice,
            quantity: ri.quantity,
          })),
        },
      },
      include: { items: true },
    });

    return NextResponse.json(
      {
        order,
        razorpay:
          paymentMethod === "RAZORPAY"
            ? {
                orderId: razorpayOrderId,
                amount: totalAmount * 100,
                currency: "INR",
                keyId: razorpayKeyId,
                sandbox: isSandboxRazorpay,
              }
            : null,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create order error:", err);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
