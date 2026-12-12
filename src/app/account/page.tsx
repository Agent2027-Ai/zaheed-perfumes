"use client";

import { useEffect, useState } from "react";
import { LogOut, Package } from "lucide-react";

interface UserInfo {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
}

interface OrderRecord {
  id: string;
  orderNumber: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
  items: { id: string; productName: string; variantName: string; quantity: number }[];
}

export default function AccountPage() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("ayaan@example.com");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("customer123");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [resetMsg, setResetMsg] = useState("");
  const [error, setError] = useState("");

  async function loadAccount() {
    setLoading(true);
    const res = await fetch("/api/auth/me");
    const data = await res.json();
    setUser(data.user || null);
    if (data.user) {
      const oRes = await fetch("/api/account/orders");
      if (oRes.ok) {
        const oData = await oRes.json();
        setOrders(oData.orders || []);
      }
    }
    setLoading(false);
  }

  useEffect(() => {
    loadAccount();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResetMsg("");
    if (mode === "forgot") {
      if (!resetToken) {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Could not send reset code");
          return;
        }
        setResetMsg(data.message);
        if (data.previewToken) setResetToken(data.previewToken);
      } else {
        const res = await fetch("/api/auth/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: resetToken, newPassword }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Reset failed");
          return;
        }
        setResetMsg(data.message);
        setResetToken("");
        setNewPassword("");
        setMode("login");
      }
      return;
    }

    const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Authentication failed");
      return;
    }
    loadAccount();
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setOrders([]);
  }

  if (loading) {
    return <div className="py-20 text-center text-sm">Loading account...</div>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-14">
        <div className="lux-card rounded-2xl p-8" style={{ borderColor: "var(--border-strong)" }}>
          <span className="text-[11px] font-semibold uppercase tracking-[0.25em]" style={{ color: "var(--gold)" }}>
            Member Lounge
          </span>
          <h1 className="mt-1 font-serif text-3xl gold-text">
            {mode === "login" ? "Sign In" : mode === "register" ? "Create Account" : "Reset Password"}
          </h1>
          <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
            Track your Zaheed Perfumes orders & saved addresses.
          </p>

          {error && (
            <div className="mt-4 rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-2 text-xs text-red-200">
              {error}
            </div>
          )}
          {resetMsg && (
            <div className="mt-4 rounded-lg border px-3 py-2 text-xs" style={{ borderColor: "var(--gold)", color: "var(--gold)" }}>
              {resetMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                    Full Name
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="lux-input w-full rounded-lg px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                    Phone
                  </label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="lux-input w-full rounded-lg px-3.5 py-2.5 text-sm"
                  />
                </div>
              </>
            )}

            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="lux-input w-full rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>

            {mode !== "forgot" ? (
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-[11px] uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                    Password
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode("forgot");
                        setError("");
                        setResetMsg("");
                      }}
                      className="text-[11px] underline"
                      style={{ color: "var(--gold)" }}
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="lux-input w-full rounded-lg px-3.5 py-2.5 text-sm"
                />
              </div>
            ) : resetToken ? (
              <>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                    Reset Code
                  </label>
                  <input
                    required
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    className="lux-input w-full rounded-lg px-3.5 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                    New Password (6+ chars)
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="lux-input w-full rounded-lg px-3.5 py-2.5 text-sm"
                  />
                </div>
              </>
            ) : null}

            <button type="submit" className="btn-gold w-full rounded-lg py-3.5 text-xs">
              {mode === "login"
                ? "Sign In"
                : mode === "register"
                ? "Create Account"
                : resetToken
                ? "Set New Password"
                : "Send Reset Code"}
            </button>
          </form>

          <div className="mt-5 text-center text-xs" style={{ color: "var(--text-muted)" }}>
            {mode === "login" ? (
              <>
                New to Zaheed Perfumes?{" "}
                <button
                  onClick={() => {
                    setMode("register");
                    setEmail("");
                    setPassword("");
                  }}
                  className="underline"
                  style={{ color: "var(--gold)" }}
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button onClick={() => setMode("login")} className="underline" style={{ color: "var(--gold)" }}>
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.25em]" style={{ color: "var(--gold)" }}>
            Member Lounge
          </span>
          <h1 className="font-serif text-4xl gold-text">Welcome Back, {user.name}</h1>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            {user.email}
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="btn-outline-gold inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>

      <div className="lux-card mt-8 rounded-2xl p-6">
        <div className="mb-4 flex items-center gap-2">
          <Package className="h-5 w-5" style={{ color: "var(--gold)" }} />
          <h2 className="font-serif text-2xl" style={{ color: "var(--gold)" }}>
            My Orders & Live Tracking
          </h2>
        </div>

        {orders.length === 0 ? (
          <p className="py-8 text-sm" style={{ color: "var(--text-muted)" }}>
            No orders placed yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-[11px] uppercase tracking-wider" style={{ borderColor: "var(--border)", color: "var(--gold)" }}>
                  <th className="py-3 pr-4">Order ID</th>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Fragrances</th>
                  <th className="py-3 pr-4">Payment</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 pr-4 font-semibold" style={{ color: "var(--gold)" }}>
                      {o.orderNumber}
                    </td>
                    <td className="py-3 pr-4 text-xs" style={{ color: "var(--text-muted)" }}>
                      {new Date(o.createdAt).toLocaleDateString("en-IN")}
                    </td>
                    <td className="py-3 pr-4">
                      {o.items.map((it) => `${it.productName} (${it.variantName} ×${it.quantity})`).join(", ")}
                    </td>
                    <td className="py-3 pr-4 text-xs">
                      {o.paymentMethod} • {o.paymentStatus}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className="rounded-full border px-2.5 py-1 text-[11px] font-semibold"
                        style={{ borderColor: "var(--border-strong)", color: "var(--gold)" }}
                      >
                        {o.orderStatus}
                      </span>
                    </td>
                    <td className="py-3 font-bold">₹{o.totalAmount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
