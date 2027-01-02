"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, CreditCard, ShieldCheck, Tag, Gift } from "lucide-react";
import { useApp } from "@/components/Providers";

interface ConfirmedOrder {
  orderNumber: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
}

export default function CheckoutPage() {
  const { cart, cartSubtotal, bundleDiscount, clearCart, showToast } = useApp();

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [city, setCity] = useState("Mumbai");
  const [pincode, setPincode] = useState("400060");
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftMessage, setGiftMessage] = useState("");
  const paymentMethod = "RAZORPAY";

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discountAmount: number } | null>(null);
  const [promoError, setPromoError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState<ConfirmedOrder | null>(null);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          setCustomerName(d.user.name || "");
          setCustomerEmail(d.user.email || "");
          setCustomerPhone(d.user.phone || "");
          if (d.user.address) setShippingAddress(d.user.address);
          if (d.user.city) setCity(d.user.city);
          if (d.user.pincode) setPincode(d.user.pincode);
        }
      })
      .catch(() => {});
  }, []);

  const discount = (appliedPromo?.discountAmount || 0) + bundleDiscount;
  const afterDiscount = Math.max(0, cartSubtotal - discount);
  const shippingFee = afterDiscount >= 499 || cart.length === 0 ? 0 : 49;
  const giftWrapFee = giftWrap ? 49 : 0;
  const total = afterDiscount + shippingFee + giftWrapFee;

  async function handleApplyPromo() {
    setPromoError("");
    if (!promoInput.trim()) return;
    const res = await fetch("/api/promos/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: promoInput, subtotal: cartSubtotal }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAppliedPromo(null);
      setPromoError(data.error || "Invalid promo code");
    } else {
      setAppliedPromo({ code: data.code, discountAmount: data.discountAmount });
      showToast(`Promo ${data.code} applied — ₹${data.discountAmount} saved!`);
    }
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (cart.length === 0) {
      setError("Your bag is empty.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          city,
          pincode,
          paymentMethod,
          giftWrap,
          giftMessage: giftWrap ? giftMessage : null,
          promoCode: appliedPromo?.code || null,
          items: cart.map((c) => ({
            productId: c.productId,
            variantId: c.variantId,
            variantName: c.variantName,
            quantity: c.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not place order");
        setSubmitting(false);
        return;
      }

      if (paymentMethod === "RAZORPAY" && data.razorpay) {
        // In sandbox mode (no live keys in .env), verify immediately as simulated Razorpay payment
        if (data.razorpay.sandbox) {
          const vRes = await fetch("/api/orders/verify-razorpay", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: data.order.id,
              razorpayOrderId: data.razorpay.orderId,
              razorpayPaymentId: `pay_sandbox_${Date.now()}`,
              sandbox: true,
            }),
          });
          const vData = await vRes.json();
          setConfirmed(vData.order || data.order);
          clearCart();
        } else {
          // Load live Razorpay Checkout script
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => {
            const rzp = new (window as unknown as { Razorpay: new (opts: Record<string, unknown>) => { open: () => void } }).Razorpay({
              key: data.razorpay.keyId,
              amount: data.razorpay.amount,
              currency: "INR",
              name: "Zaheed Perfumes",
              description: `Order ${data.order.orderNumber}`,
              order_id: data.razorpay.orderId,
              prefill: { name: customerName, email: customerEmail, contact: customerPhone },
              theme: { color: "#D4AF37" },
              handler: async (resp: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
                const vRes = await fetch("/api/orders/verify-razorpay", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    orderId: data.order.id,
                    razorpayOrderId: resp.razorpay_order_id,
                    razorpayPaymentId: resp.razorpay_payment_id,
                    razorpaySignature: resp.razorpay_signature,
                  }),
                });
                const vData = await vRes.json();
                setConfirmed(vData.order || data.order);
                clearCart();
              },
            });
            rzp.open();
          };
          document.body.appendChild(script);
        }
      } else {
        setConfirmed(data.order);
        clearCart();
      }
    } catch {
      setError("Network error while placing order.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmed) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="lux-card rounded-2xl p-10" style={{ borderColor: "var(--border-strong)" }}>
          <CheckCircle2 className="mx-auto mb-4 h-14 w-14" style={{ color: "var(--gold)" }} />
          <span className="text-[11px] font-semibold uppercase tracking-[0.25em]" style={{ color: "var(--gold)" }}>
            Order Confirmed
          </span>
          <h1 className="mt-2 font-serif text-4xl gold-text">Thank You for Your Order</h1>
          <p className="mt-3 text-sm" style={{ color: "var(--text-muted)" }}>
            Order Reference: <strong style={{ color: "var(--gold)" }}>{confirmed.orderNumber}</strong>
          </p>
          <div
            className="mx-auto my-6 max-w-sm rounded-xl border p-4 text-sm"
            style={{ borderColor: "var(--border)", background: "var(--bg-elevated)" }}
          >
            <div className="flex justify-between py-1">
              <span style={{ color: "var(--text-muted)" }}>Payment</span>
              <span className="font-semibold">{confirmed.paymentMethod} ({confirmed.paymentStatus})</span>
            </div>
            <div className="flex justify-between py-1">
              <span style={{ color: "var(--text-muted)" }}>Total Paid / Due</span>
              <span className="font-bold" style={{ color: "var(--gold)" }}>₹{confirmed.totalAmount}</span>
            </div>
          </div>
          <div
            className="mx-auto mb-6 max-w-sm rounded-xl border p-4 text-xs"
            style={{ borderColor: "var(--border-strong)", background: "rgba(212,175,55,0.08)" }}
          >
            <div className="font-bold uppercase tracking-wider" style={{ color: "var(--gold)" }}>
              ✦ Zaheed Gold Circle VIP Reward
            </div>
            <p className="mt-1" style={{ color: "var(--text-muted)" }}>
              Use code <strong style={{ color: "var(--gold)" }}>ZAHEED10</strong> on your next order for 10% off.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="btn-gold rounded px-6 py-3 text-xs">
              Continue Shopping
            </Link>
            <Link href="/account" className="btn-outline-gold rounded px-6 py-3 text-xs">
              Track in My Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <span className="text-[11px] font-semibold uppercase tracking-[0.26em]" style={{ color: "var(--gold)" }}>
        Express Guest or Member Checkout
      </span>
      <h1 className="mt-1 font-serif text-4xl gold-text">Checkout</h1>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form onSubmit={handleCheckout} className="lux-card rounded-2xl p-6 lg:col-span-7">
          <h2 className="font-serif text-2xl" style={{ color: "var(--gold)" }}>
            Shipping Details
          </h2>

          {error && (
            <div className="mt-4 rounded-lg border border-red-500/40 bg-red-950/40 px-4 py-3 text-xs text-red-200">
              {error}
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                Full Name *
              </label>
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ayaan Shaikh"
                className="lux-input w-full rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                Phone / WhatsApp (10 Digits) *
              </label>
              <input
                required
                type="tel"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                placeholder="9820144510"
                className="lux-input w-full rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1 block text-[11px] uppercase tracking-wider" style={{ color: "var(--gold)" }}>
              Email Address
            </label>
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="you@example.com"
              className="lux-input w-full rounded-lg px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="mt-4">
            <label className="mb-1 block text-[11px] uppercase tracking-wider" style={{ color: "var(--gold)" }}>
              Street Address *
            </label>
            <input
              required
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              placeholder="Flat / Building / Street / Landmark"
              className="lux-input w-full rounded-lg px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                City *
              </label>
              <input
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="lux-input w-full rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                Pincode (6 Digits) *
              </label>
              <input
                required
                type="tel"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="400060"
                className="lux-input w-full rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {/* Luxury Gold Gift Wrap & Personalized Note Card */}
          <div
            className="mt-6 rounded-xl border p-4"
            style={{ borderColor: giftWrap ? "var(--gold)" : "var(--border)", background: "var(--bg-elevated)" }}
          >
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={giftWrap}
                  onChange={(e) => setGiftWrap(e.target.checked)}
                  className="h-4 w-4 accent-[#D4AF37]"
                />
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: "var(--gold)" }}>
                    <Gift className="h-4 w-4" /> Royal Gold Gift Wrap & Handwritten Note
                  </div>
                  <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                    Wrapped in obsidian & gold ribbon with your custom message card
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold" style={{ color: "var(--gold)" }}>
                +₹49
              </span>
            </label>
            {giftWrap && (
              <textarea
                rows={2}
                maxLength={240}
                value={giftMessage}
                onChange={(e) => setGiftMessage(e.target.value)}
                placeholder="Write your personalized gift note here (e.g. Eid Mubarak / Happy Birthday!)"
                className="lux-input mt-3 w-full rounded-lg px-3 py-2 text-xs"
              />
            )}
          </div>

          {/* Payment Method — Prepaid Razorpay Only (No COD) */}
          <h3 className="mt-8 font-serif text-2xl" style={{ color: "var(--gold)" }}>
            Secure Online Payment
          </h3>
          <div className="mt-3">
            <div
              className="flex w-full items-center justify-between rounded-xl border p-4 text-left"
              style={{
                borderColor: "var(--gold)",
                background: "rgba(212,175,55,0.1)",
              }}
            >
              <div className="flex items-center gap-3">
                <CreditCard className="h-5 w-5" style={{ color: "var(--gold)" }} />
                <div>
                  <div className="text-sm font-semibold" style={{ color: "var(--gold)" }}>
                    Razorpay Instant Pay (UPI / Cards / Netbanking / Wallets)
                  </div>
                  <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                    GPay, PhonePe, Paytm, Visa, Mastercard • 100% Encrypted Prepaid Checkout
                  </div>
                </div>
              </div>
              <ShieldCheck className="h-5 w-5 shrink-0" style={{ color: "var(--gold)" }} />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || cart.length === 0}
            className="btn-gold mt-6 w-full rounded-xl py-4 text-xs font-bold"
          >
            {submitting ? "Processing Payment..." : `Pay ₹${total} Securely via Razorpay (UPI / Card)`}
          </button>

          <div
            className="mt-4 grid grid-cols-3 gap-2 rounded-xl border p-3 text-center text-[11px]"
            style={{ borderColor: "var(--border)", background: "var(--bg-elevated)", color: "var(--text-muted)" }}
          >
            <div>
              <strong className="block text-xs" style={{ color: "var(--text)" }}>100% Prepaid</strong>
              Razorpay Secured
            </div>
            <div>
              <strong className="block text-xs" style={{ color: "var(--text)" }}>Fast Dispatch</strong>
              24h Mumbai Ship
            </div>
            <div>
              <strong className="block text-xs" style={{ color: "var(--text)" }}>Zero-Leakage</strong>
              Free Replacement
            </div>
          </div>
        </form>

        {/* Order Summary */}
        <div className="lux-card h-fit rounded-2xl p-6 lg:col-span-5">
          <h2 className="font-serif text-2xl" style={{ color: "var(--gold)" }}>
            Order Summary
          </h2>

          {cart.length === 0 ? (
            <p className="py-8 text-sm" style={{ color: "var(--text-muted)" }}>
              Your bag is empty.{" "}
              <Link href="/shop" className="underline" style={{ color: "var(--gold)" }}>
                Browse fragrances
              </Link>
            </p>
          ) : (
            <div className="mt-4 divide-y" style={{ borderColor: "var(--border)" }}>
              {cart.map((item) => (
                <div key={`${item.productId}-${item.variantId}`} className="flex items-center gap-3 py-3">
                  <img
                    src={item.image || "/images/zaheed/brand-rbwei5.webp"}
                    alt={item.title}
                    className="h-14 w-14 rounded-lg border object-cover"
                    style={{ borderColor: "var(--border)" }}
                  />
                  <div className="flex-1">
                    <div className="font-serif text-lg font-semibold" style={{ color: "var(--gold)" }}>
                      {item.title}
                    </div>
                    <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                      {item.variantName} × {item.quantity}
                    </div>
                  </div>
                  <div className="text-sm font-semibold">₹{item.price * item.quantity}</div>
                </div>
              ))}
            </div>
          )}

          {/* Promo Code */}
          <div className="mt-5">
            <label className="mb-1.5 flex items-center gap-1.5 text-[11px] uppercase tracking-wider" style={{ color: "var(--gold)" }}>
              <Tag className="h-3.5 w-3.5" /> Promo Code (Try ZAHEED10)
            </label>
            <div className="flex gap-2">
              <input
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                placeholder="Enter promo code"
                className="lux-input flex-1 rounded-lg px-3 py-2 text-xs uppercase"
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                className="btn-outline-gold rounded-lg px-4 py-2 text-xs"
              >
                Apply
              </button>
            </div>
            {promoError && <p className="mt-1.5 text-xs text-red-400">{promoError}</p>}
            {appliedPromo && (
              <p className="mt-1.5 text-xs" style={{ color: "var(--gold)" }}>
                ✓ {appliedPromo.code} applied (-₹{appliedPromo.discountAmount})
              </p>
            )}
          </div>

          <div className="mt-6 space-y-2 border-t pt-4 text-sm" style={{ borderColor: "var(--border)" }}>
            <div className="flex justify-between" style={{ color: "var(--text-muted)" }}>
              <span>Subtotal</span>
              <span>₹{cartSubtotal}</span>
            </div>
            {bundleDiscount > 0 && (
              <div className="flex justify-between" style={{ color: "var(--gold)" }}>
                <span>Gift Hamper & VIP Rewards</span>
                <span>Save ₹{bundleDiscount}</span>
              </div>
            )}
            {appliedPromo && (
              <div className="flex justify-between" style={{ color: "var(--gold)" }}>
                <span>Promo ({appliedPromo.code})</span>
                <span>-₹{appliedPromo.discountAmount}</span>
              </div>
            )}
            {giftWrap && (
              <div className="flex justify-between" style={{ color: "var(--gold)" }}>
                <span>Royal Gold Gift Wrap & Note</span>
                <span>+₹49</span>
              </div>
            )}
            <div className="flex justify-between" style={{ color: "var(--text-muted)" }}>
              <span>Shipping</span>
              <span>{shippingFee === 0 ? "Complimentary" : `₹${shippingFee}`}</span>
            </div>
            <div
              className="flex justify-between border-t pt-3 text-xl font-bold"
              style={{ borderColor: "var(--border)", color: "var(--gold)" }}
            >
              <span>Total</span>
              <span>₹{total}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
