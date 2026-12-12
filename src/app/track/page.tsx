"use client";

import { useState } from "react";
import { Package, CheckCircle2, Truck, Clock } from "lucide-react";

interface TrackedOrder {
  orderNumber: string;
  customerName: string;
  city: string;
  pincode: string;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  giftWrap: boolean;
  createdAt: string;
  items: { id: string; productName: string; variantName: string; quantity: number; unitPrice: number }[];
}

const STEPS = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED"];

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  async function handleTrack(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setOrder(null);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(orderNumber.trim())}&phone=${encodeURIComponent(phone)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Order not found");
      } else {
        setOrder(data.order);
      }
    } finally {
      setLoading(false);
    }
  }

  const currentIdx = order ? Math.max(0, STEPS.indexOf(order.orderStatus)) : -1;

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <div className="text-center">
        <span className="text-[11px] font-semibold uppercase tracking-[0.26em]" style={{ color: "var(--gold)" }}>
          Live Order Status
        </span>
        <h1 className="mt-2 font-serif text-4xl sm:text-[43px] gold-text">Track Your Order</h1>
        <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
          Enter your Order ID (e.g. ZP-2026-1001) and 10-digit phone number.
        </p>
      </div>

      <form onSubmit={handleTrack} className="lux-card mt-8 space-y-4 p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-wider" style={{ color: "var(--gold)" }}>
              Order ID *
            </label>
            <input
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
              placeholder="ZP-2026-1001"
              className="lux-input w-full px-3.5 py-2.5 text-sm uppercase"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] uppercase tracking-wider" style={{ color: "var(--gold)" }}>
              10-Digit Phone Number *
            </label>
            <input
              required
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
              placeholder="9820144510"
              className="lux-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        {error && (
          <div className="rounded border border-red-500/40 bg-red-950/40 px-4 py-2.5 text-xs text-red-200">{error}</div>
        )}

        <button type="submit" disabled={loading} className="btn-gold w-full py-3.5 text-xs">
          {loading ? "Checking Status..." : "Track Order"}
        </button>
      </form>

      {order && (
        <div className="lux-card mt-8 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-4" style={{ borderColor: "var(--border)" }}>
            <div>
              <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                Order Reference
              </div>
              <div className="font-serif text-2xl font-semibold" style={{ color: "var(--gold)" }}>
                {order.orderNumber}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                Total ({order.paymentStatus})
              </div>
              <div className="text-xl font-bold">₹{order.totalAmount}</div>
            </div>
          </div>

          {/* Visual Timeline */}
          <div className="my-7 grid grid-cols-4 gap-2 text-center">
            {STEPS.map((st, idx) => {
              const done = idx <= currentIdx;
              const Icon = idx === 0 ? Clock : idx === 1 ? Package : idx === 2 ? Truck : CheckCircle2;
              return (
                <div key={st} className="flex flex-col items-center gap-1.5">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-full border"
                    style={{
                      borderColor: done ? "var(--gold)" : "var(--border)",
                      background: done ? "rgba(212,175,55,0.18)" : "var(--bg-elevated)",
                      color: done ? "var(--gold)" : "var(--text-muted)",
                    }}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: done ? "var(--gold)" : "var(--text-muted)" }}>
                    {st}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="space-y-2 border-t pt-4 text-xs" style={{ borderColor: "var(--border)" }}>
            <div style={{ color: "var(--text-muted)" }}>
              Delivering to <strong style={{ color: "var(--text)" }}>{order.customerName}</strong> ({order.city}, {order.pincode})
            </div>
            {order.items.map((it) => (
              <div key={it.id} className="flex justify-between">
                <span>
                  {it.productName} ({it.variantName}) × {it.quantity}
                </span>
                <span className="font-semibold">₹{it.unitPrice * it.quantity}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
