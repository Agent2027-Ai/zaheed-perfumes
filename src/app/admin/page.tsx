"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Package,
  ShoppingCart,
  Tag,
  Plus,
  Edit3,
  Trash2,
  Upload,
  Sun,
  Moon,
  ExternalLink,
  X,
  Image as ImageIcon,
  LogOut,
  Lock,
  MessageSquare,
  Gift,
  Users,
  Download,
  Printer,
} from "lucide-react";
import { FlaconIcon, BoutiqueBagIcon } from "@/components/LuxuryIcons";
import { useApp } from "@/components/Providers";

interface Variant {
  id?: string;
  label: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
}

interface AdminProduct {
  id: string;
  slug: string;
  title: string;
  category: string;
  shortDescription: string;
  description: string;
  topNotes: string;
  heartNotes: string;
  baseNotes: string;
  longevity: string;
  concentration: string;
  images: string[];
  featured: boolean;
  active: boolean;
  variants: Variant[];
}

interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  city: string;
  totalAmount: number;
  discountAmount: number;
  promoCode: string | null;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  giftWrap?: boolean;
  giftMessage?: string | null;
  createdAt: string;
  items: { id: string; productName: string; variantName: string; quantity: number; unitPrice: number }[];
}

interface AdminReview {
  id: string;
  customerName: string;
  city: string;
  rating: number;
  comment: string;
  approved: boolean;
  createdAt: string;
  product: { title: string; slug: string };
}

interface AdminCustomer {
  key: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  registered: boolean;
  ordersCount: number;
  totalSpent: number;
  lastOrderAt: string | null;
}

interface AdminPromo {
  id: string;
  code: string;
  discountType: string;
  discountValue: number;
  minOrder: number;
  maxUses: number;
  usedCount: number;
  active: boolean;
}

interface ReportData {
  mode: string;
  start: string;
  end: string;
  summary: {
    totalRevenue: number;
    totalOrders: number;
    totalDiscount: number;
    avgOrderValue: number;
    razorpayCount: number;
    razorpayRevenue: number;
    codCount: number;
    codRevenue: number;
  };
  dailySeries: { date: string; revenue: number; orders: number }[];
  topProducts: { name: string; units: number; revenue: number }[];
  orders: AdminOrder[];
}

const EMPTY_PRODUCT: Omit<AdminProduct, "id" | "slug"> = {
  title: "",
  category: "For Him",
  shortDescription: "",
  description: "",
  topNotes: "",
  heartNotes: "",
  baseNotes: "",
  longevity: "8–12 Hours",
  concentration: "Extrait de Parfum",
  images: ["/images/zaheed/brand-rbwei5.webp"],
  featured: false,
  active: true,
  variants: [
    { label: "10 ml", price: 149, compareAtPrice: 199, stock: 20 },
    { label: "30 ml", price: 399, compareAtPrice: 499, stock: 20 },
    { label: "50 ml", price: 599, compareAtPrice: 699, stock: 20 },
  ],
};

export default function AdminPortalPage() {
  const { theme, toggleTheme, showToast } = useApp();

  // Admin Auth Gate
  const [authChecked, setAuthChecked] = useState(false);
  const [adminUser, setAdminUser] = useState<{ name: string; email: string; role: string } | null>(null);
  const [loginEmail, setLoginEmail] = useState("admin@zaheedperfumes.com");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<"reports" | "orders" | "products" | "promos" | "reviews" | "customers">("reports");
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [promos, setPromos] = useState<AdminPromo[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [totalPromoUsage, setTotalPromoUsage] = useState(0);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);

  // Report Filters
  const todayStr = new Date().toISOString().slice(0, 10);
  const monthStr = new Date().toISOString().slice(0, 7);
  const weekAgoStr = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);

  const [reportMode, setReportMode] = useState<"single" | "range" | "weekly" | "monthly">("monthly");
  const [singleDate, setSingleDate] = useState(todayStr);
  const [rangeFrom, setRangeFrom] = useState(weekAgoStr);
  const [rangeTo, setRangeTo] = useState(todayStr);
  const [reportMonth, setReportMonth] = useState(monthStr);
  const [report, setReport] = useState<ReportData | null>(null);

  // Product Editor Modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<AdminProduct, "id" | "slug">>(EMPTY_PRODUCT);
  const [customImgUrl, setCustomImgUrl] = useState("");
  const [showGalleryPicker, setShowGalleryPicker] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  // New Promo Form
  const [newPromo, setNewPromo] = useState({
    code: "",
    discountType: "PERCENT",
    discountValue: 10,
    minOrder: 499,
    maxUses: 100,
  });

  async function checkAuth() {
    const res = await fetch("/api/auth/me", { cache: "no-store" });
    const data = await res.json();
    if (data.user && data.user.role === "ADMIN") {
      setAdminUser(data.user);
    } else {
      setAdminUser(null);
    }
    setAuthChecked(true);
  }

  async function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Invalid credentials");
      } else if (data.user?.role !== "ADMIN") {
        setLoginError("This account does not have Admin privileges.");
      } else {
        setAdminUser(data.user);
        setLoginPassword("");
        showToast("Welcome to Zaheed Perfumes Admin Portal");
      }
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleAdminLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAdminUser(null);
    showToast("Signed out of Admin Portal");
  }

  async function loadAll() {
    const [pRes, oRes, prRes, gRes, rRes, cRes] = await Promise.all([
      fetch("/api/admin/products", { cache: "no-store" }),
      fetch("/api/admin/orders", { cache: "no-store" }),
      fetch("/api/admin/promos", { cache: "no-store" }),
      fetch("/api/admin/upload", { cache: "no-store" }),
      fetch("/api/admin/reviews", { cache: "no-store" }),
      fetch("/api/admin/customers", { cache: "no-store" }),
    ]);
    if (pRes.status === 401) {
      setAdminUser(null);
      return;
    }
    const [pData, oData, prData, gData, rData, cData] = await Promise.all([
      pRes.json(),
      oRes.json(),
      prRes.json(),
      gRes.json(),
      rRes.json(),
      cRes.json(),
    ]);
    setProducts(pData.products || []);
    setOrders(oData.orders || []);
    setPromos(prData.promos || []);
    setTotalPromoUsage(prData.totalUsage || 0);
    setGalleryImages(gData.images || []);
    setReviews(rData.reviews || []);
    setCustomers(cData.customers || []);
  }

  async function loadReport() {
    if (!adminUser) return;
    const params = new URLSearchParams({ mode: reportMode });
    if (reportMode === "single") params.set("date", singleDate);
    if (reportMode === "range") {
      params.set("from", rangeFrom);
      params.set("to", rangeTo);
    }
    if (reportMode === "monthly") params.set("month", reportMonth);
    const res = await fetch(`/api/admin/reports?${params.toString()}`, { cache: "no-store" });
    if (res.ok) setReport(await res.json());
  }

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (adminUser) {
      loadAll();
      loadReport();
    }
  }, [adminUser]);

  useEffect(() => {
    if (adminUser) loadReport();
  }, [reportMode, singleDate, rangeFrom, rangeTo, reportMonth]);

  // --- Product CRUD ---
  function openNewProduct() {
    setEditingId(null);
    setForm(JSON.parse(JSON.stringify(EMPTY_PRODUCT)));
    setShowGalleryPicker(false);
    setEditorOpen(true);
  }

  function openEditProduct(p: AdminProduct) {
    setEditingId(p.id);
    setForm({
      title: p.title,
      category: p.category,
      shortDescription: p.shortDescription,
      description: p.description,
      topNotes: p.topNotes,
      heartNotes: p.heartNotes,
      baseNotes: p.baseNotes,
      longevity: p.longevity,
      concentration: p.concentration,
      images: [...p.images],
      featured: p.featured,
      active: p.active,
      variants: p.variants.map((v) => ({ ...v })),
    });
    setShowGalleryPicker(false);
    setEditorOpen(true);
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const url = editingId ? `/api/admin/products/${editingId}` : "/api/admin/products";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const d = await res.json();
        showToast(d.error || "Failed to save fragrance");
      } else {
        showToast(editingId ? "Fragrance updated — Live Storefront synced!" : "New fragrance added to Live Storefront!");
        setEditorOpen(false);
        await loadAll();
      }
    } finally {
      setSavingProduct(false);
    }
  }

  async function handleDeleteProduct(p: AdminProduct) {
    if (!confirm(`Delete "${p.title}" permanently?`)) return;
    const res = await fetch(`/api/admin/products/${p.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast(`Deleted ${p.title}`);
      loadAll();
    }
  }

  async function handleQuickStockToggle(p: AdminProduct) {
    const total = p.variants.reduce((s, v) => s + v.stock, 0);
    const updatedVariants = p.variants.map((v) => ({ ...v, stock: total > 0 ? 0 : 20 }));
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variants: updatedVariants }),
    });
    if (res.ok) {
      showToast(total > 0 ? `${p.title} marked Out of Stock` : `${p.title} restocked!`);
      loadAll();
    }
  }

  async function handleQuickStockAdjust(p: AdminProduct, delta: number) {
    const updatedVariants = p.variants.map((v, i) =>
      i === 0 ? { ...v, stock: Math.max(0, v.stock + delta) } : v
    );
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variants: updatedVariants }),
    });
    if (res.ok) {
      showToast(`Stock updated for ${p.title}`);
      loadAll();
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      setForm((f) => ({ ...f, images: [data.url, ...f.images] }));
      setGalleryImages((g) => [data.url, ...g]);
      showToast("Image uploaded & added!");
    }
  }

  async function updateOrderStatus(id: string, field: "orderStatus" | "paymentStatus", value: string) {
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: value }),
    });
    if (res.ok) {
      showToast("Order updated!");
      loadAll();
      loadReport();
    }
  }

  async function handleCreatePromo(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/promos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newPromo),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Could not create promo");
      return;
    }
    showToast(`Promo ${data.promo.code} created — live at Checkout!`);
    setNewPromo({ code: "", discountType: "PERCENT", discountValue: 10, minOrder: 499, maxUses: 100 });
    loadAll();
  }

  async function updatePromo(id: string, patch: Partial<AdminPromo>) {
    const res = await fetch(`/api/admin/promos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      showToast("Promo updated!");
      loadAll();
    }
  }

  async function deletePromo(id: string) {
    const res = await fetch(`/api/admin/promos/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Promo deleted");
      loadAll();
    }
  }

  async function toggleReviewApproval(id: string, approved: boolean) {
    const res = await fetch(`/api/admin/reviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approved }),
    });
    if (res.ok) {
      showToast(approved ? "Review approved — live on Product Page!" : "Review hidden");
      loadAll();
    }
  }

  async function deleteReview(id: string) {
    const res = await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Review deleted");
      loadAll();
    }
  }

  function exportOrdersCSV(list: AdminOrder[], filenamePrefix = "zaheed-orders") {
    const headers = ["Order ID", "Date", "Customer", "Phone", "City", "Items", "Payment", "Status", "Discount (INR)", "Total (INR)"];
    const rows = list.map((o) => [
      o.orderNumber,
      new Date(o.createdAt).toLocaleDateString("en-IN"),
      o.customerName,
      o.customerPhone,
      o.city,
      o.items.map((i) => `${i.productName} ${i.variantName} x${i.quantity}`).join(" | "),
      `${o.paymentMethod} (${o.paymentStatus})`,
      o.orderStatus,
      o.discountAmount,
      o.totalAmount,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filenamePrefix}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("CSV exported for Excel!");
  }

  function printInvoice(o: AdminOrder) {
    const win = window.open("", "_blank", "width=760,height=900");
    if (!win) return;
    const rows = o.items
      .map(
        (i) =>
          `<tr><td style="padding:8px;border-bottom:1px solid #ddd;">${i.productName} (${i.variantName})</td><td style="padding:8px;border-bottom:1px solid #ddd;text-align:center;">${i.quantity}</td><td style="padding:8px;border-bottom:1px solid #ddd;text-align:right;">₹${i.unitPrice}</td><td style="padding:8px;border-bottom:1px solid #ddd;text-align:right;">₹${i.unitPrice * i.quantity}</td></tr>`
      )
      .join("");
    win.document.write(`
      <html><head><title>Invoice ${o.orderNumber}</title></head>
      <body style="font-family:Georgia,serif;padding:36px;color:#111;">
        <div style="display:flex;justify-content:space-between;border-bottom:2px solid #9e7619;padding-bottom:16px;">
          <div>
            <h1 style="margin:0;color:#9e7619;">ZAHEED PERFUMES</h1>
            <p style="margin:4px 0;font-size:12px;">Near Sunni Jama Masjid, Bandra Plot, Jogeshwari East, Mumbai 400060<br/>+91 86938 23006 • zaheedperfumes@gmail.com</p>
          </div>
          <div style="text-align:right;">
            <strong>TAX INVOICE / PACKING SLIP</strong><br/>
            <span style="font-size:13px;">Order: ${o.orderNumber}</span><br/>
            <span style="font-size:12px;">Date: ${new Date(o.createdAt).toLocaleDateString("en-IN")}</span>
          </div>
        </div>
        <div style="margin:20px 0;font-size:14px;">
          <strong>Ship To:</strong><br/>
          ${o.customerName} (${o.customerPhone})<br/>
          ${o.city}
          ${o.giftWrap ? `<div style="margin-top:8px;padding:8px;border:1px solid #9e7619;"><strong>Royal Gold Gift Wrap</strong>${o.giftMessage ? ` — Note: "${o.giftMessage}"` : ""}</div>` : ""}
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <thead><tr style="background:#f5f0e4;"><th style="padding:8px;text-align:left;">Fragrance</th><th style="padding:8px;">Qty</th><th style="padding:8px;text-align:right;">Price</th><th style="padding:8px;text-align:right;">Total</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <div style="margin-top:20px;text-align:right;font-size:16px;">
          ${o.discountAmount > 0 ? `<div>Discount: -₹${o.discountAmount}</div>` : ""}
          <strong>Grand Total (${o.paymentMethod} • ${o.paymentStatus}): ₹${o.totalAmount}</strong>
        </div>
        <script>window.onload = () => window.print();</script>
      </body></html>
    `);
    win.document.close();
  }

  // ==================== ADMIN LOGIN GATE ====================
  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm" style={{ color: "var(--gold)" }}>
        Verifying Admin Session...
      </div>
    );
  }

  if (!adminUser) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 py-12">
        <div
          className="lux-card w-full max-w-md rounded-2xl p-8 sm:p-10"
          style={{ borderColor: "var(--border-strong)" }}
        >
          <div className="mb-7 flex flex-col items-center text-center">
            <img src="/images/zaheed-logo-transparent.png" alt="Zaheed Perfumes" className="mb-4 h-16 w-auto" />
            <h1 className="font-serif text-3xl font-medium" style={{ color: "var(--text)" }}>
              Admin Portal Login
            </h1>
            <p className="mt-1.5 text-sm" style={{ color: "var(--text-muted)" }}>
              Sign in to manage fragrances, stock, reports, and promo codes.
            </p>
          </div>

          {loginError && (
            <div role="alert" className="mb-4 rounded-lg border border-red-500/40 bg-red-950/40 px-4 py-2.5 text-xs text-red-200">
              {loginError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="lux-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter admin password"
                className="lux-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            <button type="submit" disabled={loggingIn} className="btn-gold w-full py-3.5 text-xs">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              {loggingIn ? "Signing In..." : "Sign In to Admin Portal"}
            </button>
          </form>

          <div
            className="mt-6 flex items-center justify-between border-t pt-4 text-xs"
            style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
          >
            <Link href="/" className="hover:underline" style={{ color: "var(--gold)" }}>
              Back to Storefront
            </Link>
            <button type="button" onClick={toggleTheme} className="inline-flex items-center gap-1.5" style={{ color: "var(--gold)" }}>
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" aria-hidden="true" /> : <Moon className="h-3.5 w-3.5" aria-hidden="true" />}
              {theme === "dark" ? "Light Mode" : "Dark Mode"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const maxChartRev = Math.max(1, ...(report?.dailySeries.map((d) => d.revenue) || [1]));

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[260px_1fr]">
      {/* ==================== DEDICATED ADMIN SIDEBAR ==================== */}
      <aside
        className="flex flex-col border-b p-5 lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r"
        style={{ background: "var(--bg-elevated)", borderColor: "var(--border)" }}
      >
        <div className="border-b pb-5" style={{ borderColor: "var(--border)" }}>
          <img src="/images/zaheed-logo-nav.png" alt="Zaheed Perfumes" className="h-11 w-auto" />
          <div className="mt-2 text-[10px] font-semibold uppercase tracking-[0.22em]" style={{ color: "var(--gold)" }}>
            Admin Backoffice Portal
          </div>
        </div>

        <nav aria-label="Admin sections" className="mt-5 flex flex-wrap gap-1.5 lg:flex-col">
          {[
            { id: "reports", label: "Sales Reports", count: null, icon: BarChart3 },
            { id: "orders", label: "Orders", count: orders.length, icon: BoutiqueBagIcon },
            { id: "products", label: "Fragrances", count: products.length, icon: FlaconIcon },
            { id: "promos", label: "Promo Codes", count: promos.length, icon: Tag },
            { id: "customers", label: "Customers", count: customers.length, icon: Users },
            { id: "reviews", label: "Reviews", count: reviews.length, icon: MessageSquare },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                className="flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-all"
                style={{
                  borderColor: active ? "var(--border-strong)" : "transparent",
                  background: active ? "var(--gold-tint)" : "transparent",
                  color: active ? "var(--gold)" : "var(--text-muted)",
                }}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {item.count !== null && (
                  <span
                    className="font-mono tabular-nums rounded-full px-2 py-0.5 text-[10px]"
                    style={{
                      background: active ? "var(--bg-card)" : "var(--bg-subtle)",
                      color: active ? "var(--gold)" : "var(--text-muted)",
                    }}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto hidden space-y-2.5 border-t pt-5 lg:block" style={{ borderColor: "var(--border)" }}>
          <div className="px-1 text-[11px]" style={{ color: "var(--text-muted)" }}>
            Signed in as <strong style={{ color: "var(--gold)" }}>{adminUser.name}</strong>
          </div>
          <Link
            href="/"
            target="_blank"
            className="btn-outline-gold flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-[11px]"
          >
            <ExternalLink className="h-3.5 w-3.5" /> View Live Storefront
          </Link>
          <button
            onClick={handleAdminLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/35 py-2 text-[11px] font-semibold uppercase tracking-wider text-red-400 transition-colors hover:bg-red-950/40"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* ==================== MAIN ADMIN WORKSPACE ==================== */}
      <div className="min-w-0 p-5 sm:p-8">
        <div
          className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b pb-5"
          style={{ borderColor: "var(--border)" }}
        >
          <div>
            <h1 className="font-serif text-3xl font-medium tracking-tight sm:text-4xl" style={{ color: "var(--text)" }}>
              {tab === "reports" && "Sales & Revenue Reports"}
              {tab === "orders" && "Orders & Fulfillment"}
              {tab === "products" && "Fragrances, Images & Stock"}
              {tab === "promos" && "Promo Codes & Usage Control"}
              {tab === "customers" && "Customer Directory"}
              {tab === "reviews" && "Customer Reviews Moderation"}
            </h1>
            <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
              Changes sync immediately to the live customer storefront.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wider"
              style={{ borderColor: "var(--border-strong)", color: "var(--gold)", background: "var(--bg-card)" }}
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              {theme === "dark" ? "Light Mode" : "Dark Mode"}
            </button>
            <button
              onClick={() => exportOrdersCSV(tab === "reports" && report ? report.orders : orders, tab === "reports" ? "zaheed-report" : "zaheed-orders")}
              className="btn-outline-gold inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2.5 text-xs"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
            <button
              onClick={openNewProduct}
              className="btn-gold inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-xs"
            >
              <Plus className="h-4 w-4" /> Add New Fragrance
            </button>
          </div>
        </div>

        {/* ==================== TAB 1: SALES REPORTS ==================== */}
        {tab === "reports" && (
          <div className="space-y-6">
            <div className="lux-card rounded-xl p-5">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                    Period:
                  </span>
                  {[
                    { id: "single", label: "Single Day" },
                    { id: "range", label: "Selected Days" },
                    { id: "weekly", label: "Weekly (7d)" },
                    { id: "monthly", label: "Monthly" },
                  ].map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setReportMode(m.id as typeof reportMode)}
                      className="rounded-full border px-4 py-1.5 text-xs font-semibold transition-all"
                      style={{
                        borderColor: reportMode === m.id ? "var(--gold)" : "var(--border)",
                        background: reportMode === m.id ? "rgba(212,175,55,0.16)" : "var(--bg-elevated)",
                        color: reportMode === m.id ? "var(--gold)" : "var(--text-muted)",
                      }}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {reportMode === "single" && (
                    <div className="flex items-center gap-2 text-xs">
                      <span style={{ color: "var(--text-muted)" }}>Date:</span>
                      <input
                        type="date"
                        value={singleDate}
                        onChange={(e) => setSingleDate(e.target.value)}
                        className="lux-input rounded-lg px-3 py-1.5 text-xs"
                      />
                    </div>
                  )}
                  {reportMode === "range" && (
                    <>
                      <div className="flex items-center gap-2 text-xs">
                        <span style={{ color: "var(--text-muted)" }}>From:</span>
                        <input
                          type="date"
                          value={rangeFrom}
                          onChange={(e) => setRangeFrom(e.target.value)}
                          className="lux-input rounded-lg px-3 py-1.5 text-xs"
                        />
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span style={{ color: "var(--text-muted)" }}>To:</span>
                        <input
                          type="date"
                          value={rangeTo}
                          onChange={(e) => setRangeTo(e.target.value)}
                          className="lux-input rounded-lg px-3 py-1.5 text-xs"
                        />
                      </div>
                    </>
                  )}
                  {reportMode === "monthly" && (
                    <div className="flex items-center gap-2 text-xs">
                      <span style={{ color: "var(--text-muted)" }}>Month:</span>
                      <input
                        type="month"
                        value={reportMonth}
                        onChange={(e) => setReportMonth(e.target.value)}
                        className="lux-input rounded-lg px-3 py-1.5 text-xs"
                      />
                    </div>
                  )}
                  {report && (
                    <span
                      className="font-mono tabular-nums rounded-full border px-3 py-1 text-[11px] font-medium"
                      style={{ borderColor: "var(--border)", color: "var(--gold)" }}
                    >
                      {report.start} — {report.end}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="lux-card rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                    Period Revenue
                  </span>
                  <span className="rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: "rgba(52, 211, 153, 0.14)", color: "#34d399" }}>
                    100% Prepaid
                  </span>
                </div>
                <div className="tabular-nums mt-2 text-3xl font-bold" style={{ color: "var(--text)" }}>
                  ₹{report?.summary.totalRevenue ?? 0}
                </div>
                <div className="tabular-nums mt-1 text-xs" style={{ color: "var(--gold)" }}>
                  ₹{report?.summary.razorpayRevenue ?? 0} via Razorpay UPI/Card
                </div>
              </div>
              <div className="lux-card rounded-2xl p-5">
                <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  Total Orders
                </span>
                <div className="tabular-nums mt-2 text-3xl font-bold" style={{ color: "var(--text)" }}>
                  {report?.summary.totalOrders ?? 0}
                </div>
                <div className="tabular-nums mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                  {report?.summary.razorpayCount ?? 0} verified online orders
                </div>
              </div>
              <div className="lux-card rounded-2xl p-5">
                <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  Avg Order Value
                </span>
                <div className="tabular-nums mt-2 text-3xl font-bold" style={{ color: "var(--gold)" }}>
                  ₹{report?.summary.avgOrderValue ?? 0}
                </div>
                <div className="tabular-nums mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                  ₹{report?.summary.totalDiscount ?? 0} promo &amp; bundle savings
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTab("products")}
                className="lux-card lux-card-interactive rounded-2xl p-5 text-left"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                    Low Stock Alerts
                  </span>
                  <span className="rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: "rgba(251, 191, 36, 0.14)", color: "#fbbf24" }}>
                    Inventory
                  </span>
                </div>
                <div className="tabular-nums mt-2 text-3xl font-bold" style={{ color: "var(--text)" }}>
                  {products.reduce((acc, p) => acc + p.variants.filter((v) => v.stock <= 5).length, 0)}
                </div>
                <div className="mt-1 text-xs font-medium" style={{ color: "var(--gold)" }}>
                  Manage stock &amp; pricing →
                </div>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lux-card rounded-xl p-6 lg:col-span-7">
                <h3 className="font-serif text-2xl" style={{ color: "var(--gold)" }}>
                  Daily Revenue Breakdown
                </h3>
                {!report || report.dailySeries.length === 0 ? (
                  <p className="py-12 text-center text-sm" style={{ color: "var(--text-muted)" }}>
                    No orders recorded in this selected period.
                  </p>
                ) : (
                  <div className="mt-6 flex items-end justify-around gap-4 overflow-x-auto pb-2" style={{ minHeight: 200 }}>
                    {report.dailySeries.map((d) => {
                      const pct = Math.max(18, Math.round((d.revenue / maxChartRev) * 145));
                      return (
                        <div key={d.date} className="flex min-w-[70px] flex-col items-center gap-2">
                          <span className="text-xs font-bold" style={{ color: "var(--gold)" }}>
                            ₹{d.revenue}
                          </span>
                          <div
                            className="w-11 rounded-t-lg"
                            style={{ height: `${pct}px`, background: "var(--gold-gradient)" }}
                          />
                          <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                            {d.date.slice(5)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="lux-card rounded-xl p-6 lg:col-span-5">
                <h3 className="font-serif text-2xl" style={{ color: "var(--gold)" }}>
                  Top Fragrances in Period
                </h3>
                {!report || report.topProducts.length === 0 ? (
                  <p className="py-12 text-center text-sm" style={{ color: "var(--text-muted)" }}>
                    No sales yet for this period.
                  </p>
                ) : (
                  <div className="mt-4 divide-y" style={{ borderColor: "var(--border)" }}>
                    {report.topProducts.map((tp) => (
                      <div key={tp.name} className="flex items-center justify-between py-3 text-sm">
                        <div>
                          <div className="font-semibold" style={{ color: "var(--gold)" }}>
                            {tp.name}
                          </div>
                          <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                            {tp.units} {tp.units === 1 ? "bottle" : "bottles"} sold
                          </div>
                        </div>
                        <div className="font-bold">₹{tp.revenue}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: ORDERS ==================== */}
        {tab === "orders" && (
          <div className="lux-card overflow-hidden rounded-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr
                    className="border-b text-[11px] uppercase tracking-wider"
                    style={{ background: "var(--bg-elevated)", borderColor: "var(--border)", color: "var(--gold)" }}
                  >
                    <th className="whitespace-nowrap px-5 py-3.5">Order ID</th>
                    <th className="whitespace-nowrap px-4 py-3.5">Date</th>
                    <th className="px-4 py-3.5">Customer</th>
                    <th className="px-4 py-3.5">Items</th>
                    <th className="whitespace-nowrap px-4 py-3.5">Payment</th>
                    <th className="whitespace-nowrap px-4 py-3.5">Fulfillment</th>
                    <th className="whitespace-nowrap px-5 py-3.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
                  {orders.map((o) => (
                    <tr key={o.id} className="align-middle">
                      <td className="whitespace-nowrap px-5 py-4 font-bold" style={{ color: "var(--gold)" }}>
                        {o.orderNumber}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-xs" style={{ color: "var(--text-muted)" }}>
                        {new Date(o.createdAt).toLocaleDateString("en-IN")}
                      </td>
                      <td className="px-4 py-4">
                        <div className="font-semibold">{o.customerName}</div>
                        <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                          {o.customerPhone} • {o.city}
                        </div>
                      </td>
                      <td className="max-w-xs px-4 py-4 text-xs leading-relaxed">
                        <div>{o.items.map((it) => `${it.productName} (${it.variantName} ×${it.quantity})`).join(", ")}</div>
                        {o.giftWrap && (
                          <div className="mt-1 inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px]" style={{ borderColor: "var(--border-strong)", color: "var(--gold)" }}>
                            <Gift className="h-3 w-3" /> Gift Wrap{o.giftMessage ? `: "${o.giftMessage}"` : ""}
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-semibold" style={{ color: "var(--text-muted)" }}>
                            {o.paymentMethod}
                          </span>
                          <select
                            value={o.paymentStatus}
                            onChange={(e) => updateOrderStatus(o.id, "paymentStatus", e.target.value)}
                            className="lux-input rounded px-2 py-1 text-[11px] font-semibold"
                            style={{ color: "var(--gold)" }}
                          >
                            <option value="PENDING">PENDING</option>
                            <option value="PAID">PAID</option>
                            <option value="FAILED">FAILED</option>
                          </select>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        <select
                          value={o.orderStatus}
                          onChange={(e) => updateOrderStatus(o.id, "orderStatus", e.target.value)}
                          className="lux-input rounded px-2.5 py-1.5 text-xs font-semibold"
                          style={{ color: "var(--gold)" }}
                        >
                          <option value="PENDING">PENDING</option>
                          <option value="CONFIRMED">CONFIRMED</option>
                          <option value="SHIPPED">SHIPPED</option>
                          <option value="DELIVERED">DELIVERED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right font-bold">
                        <div className="flex items-center justify-end gap-2">
                          <span>₹{o.totalAmount}</span>
                          <button
                            onClick={() => printInvoice(o)}
                            title="Print Invoice & Packing Slip"
                            className="btn-outline-gold inline-flex items-center gap-1 rounded px-2 py-1 text-[10px]"
                          >
                            <Printer className="h-3 w-3" /> Print
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: FRAGRANCES & STOCK ==================== */}
        {tab === "products" && (
          <div className="lux-card overflow-hidden rounded-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr
                    className="border-b text-[11px] uppercase tracking-wider"
                    style={{ background: "var(--bg-elevated)", borderColor: "var(--border)", color: "var(--gold)" }}
                  >
                    <th className="px-5 py-3.5">Fragrance</th>
                    <th className="px-4 py-3.5">Bottle Sizes (Price · Stock)</th>
                    <th className="whitespace-nowrap px-4 py-3.5 text-center">Total Stock</th>
                    <th className="whitespace-nowrap px-4 py-3.5 text-center">Status</th>
                    <th className="whitespace-nowrap px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
                  {products.map((p) => {
                    const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);
                    return (
                      <tr key={p.id} className="align-middle">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3.5">
                            <img
                              src={p.images[0] || "/images/zaheed/brand-rbwei5.webp"}
                              alt={p.title}
                              className="h-12 w-12 shrink-0 rounded-lg border object-cover"
                              style={{ borderColor: "var(--border)" }}
                            />
                            <div>
                              <div className="font-serif text-lg font-semibold leading-tight" style={{ color: "var(--gold)" }}>
                                {p.title}
                              </div>
                              <div className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
                                {p.category} • {p.active ? "Live" : "Hidden"}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex flex-wrap gap-1.5">
                            {p.variants.map((v, idx) => (
                              <span
                                key={idx}
                                className="rounded-md border px-2 py-1 text-[11px]"
                                style={{
                                  background: "var(--bg-elevated)",
                                  borderColor: v.stock > 0 ? "var(--border)" : "rgba(239,68,68,0.4)",
                                  color: v.stock > 0 ? "var(--text-muted)" : "#f87171",
                                }}
                              >
                                <strong style={{ color: "var(--text)" }}>{v.label}</strong> ₹{v.price} · {v.stock}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => handleQuickStockAdjust(p, -5)}
                              className="h-7 w-7 rounded border text-xs font-bold"
                              style={{ borderColor: "var(--border-strong)", color: "var(--gold)" }}
                            >
                              -
                            </button>
                            <span className="min-w-[34px] text-center font-semibold">{totalStock}</span>
                            <button
                              onClick={() => handleQuickStockAdjust(p, 5)}
                              className="h-7 w-7 rounded border text-xs font-bold"
                              style={{ borderColor: "var(--border-strong)", color: "var(--gold)" }}
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-center">
                          {totalStock <= 0 ? (
                            <span className="inline-block rounded-full border border-red-500/60 bg-red-950/40 px-2.5 py-1 text-[11px] font-semibold text-red-300">
                              Out of Stock
                            </span>
                          ) : totalStock < 10 ? (
                            <span className="inline-block rounded-full border border-amber-500/60 bg-amber-950/40 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
                              Low Stock
                            </span>
                          ) : (
                            <span
                              className="inline-block rounded-full border px-2.5 py-1 text-[11px] font-semibold"
                              style={{ borderColor: "var(--border-strong)", color: "var(--gold)" }}
                            >
                              In Stock
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => openEditProduct(p)}
                              className="btn-outline-gold inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-[11px]"
                            >
                              <Edit3 className="h-3.5 w-3.5" /> Edit All
                            </button>
                            <button
                              onClick={() => handleQuickStockToggle(p)}
                              className="btn-outline-gold rounded-md px-3 py-1.5 text-[11px]"
                            >
                              {totalStock > 0 ? "Mark Out" : "Restock"}
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p)}
                              className="rounded-md border border-red-500/40 p-1.5 text-red-400 hover:bg-red-950/40"
                              aria-label="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== TAB 4: PROMO CODES ==================== */}
        {tab === "promos" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="lux-card rounded-xl p-5">
                <span className="text-[11px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  Total Promo Redemptions
                </span>
                <div className="mt-2 text-3xl font-bold" style={{ color: "var(--gold)" }}>
                  {totalPromoUsage}
                </div>
              </div>
              <div className="lux-card rounded-xl p-5">
                <span className="text-[11px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  Active Promo Codes
                </span>
                <div className="mt-2 text-3xl font-bold" style={{ color: "var(--gold)" }}>
                  {promos.filter((p) => p.active).length} / {promos.length}
                </div>
              </div>
              <div className="lux-card rounded-xl p-5">
                <span className="text-[11px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  Remaining Capacity
                </span>
                <div className="mt-2 text-3xl font-bold" style={{ color: "var(--gold)" }}>
                  {promos.reduce((s, p) => s + Math.max(0, p.maxUses - p.usedCount), 0)}
                </div>
              </div>
            </div>

            <form onSubmit={handleCreatePromo} className="lux-card rounded-xl p-6">
              <h3 className="font-serif text-2xl" style={{ color: "var(--gold)" }}>
                Add New Promo Code
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
                <div>
                  <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                    Code *
                  </label>
                  <input
                    required
                    value={newPromo.code}
                    onChange={(e) => setNewPromo({ ...newPromo, code: e.target.value.toUpperCase() })}
                    placeholder="EID20"
                    className="lux-input w-full rounded-lg px-3 py-2 text-xs uppercase"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                    Discount Type
                  </label>
                  <select
                    value={newPromo.discountType}
                    onChange={(e) => setNewPromo({ ...newPromo, discountType: e.target.value })}
                    className="lux-input w-full rounded-lg px-3 py-2 text-xs"
                  >
                    <option value="PERCENT">% Percentage</option>
                    <option value="FLAT">₹ Flat INR</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                    Value
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newPromo.discountValue}
                    onChange={(e) => setNewPromo({ ...newPromo, discountValue: Number(e.target.value) })}
                    className="lux-input w-full rounded-lg px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                    Min Order (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={newPromo.minOrder}
                    onChange={(e) => setNewPromo({ ...newPromo, minOrder: Number(e.target.value) })}
                    className="lux-input w-full rounded-lg px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                    Max Usage Limit
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newPromo.maxUses}
                    onChange={(e) => setNewPromo({ ...newPromo, maxUses: Number(e.target.value) })}
                    className="lux-input w-full rounded-lg px-3 py-2 text-xs"
                  />
                </div>
                <div className="flex items-end">
                  <button type="submit" className="btn-gold w-full rounded-lg py-2.5 text-xs">
                    + Add Promo
                  </button>
                </div>
              </div>
            </form>

            <div className="lux-card overflow-hidden rounded-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr
                      className="border-b text-[11px] uppercase tracking-wider"
                      style={{ background: "var(--bg-elevated)", borderColor: "var(--border)", color: "var(--gold)" }}
                    >
                      <th className="whitespace-nowrap px-5 py-3.5">Code</th>
                      <th className="whitespace-nowrap px-4 py-3.5">Discount</th>
                      <th className="whitespace-nowrap px-4 py-3.5">Min Order</th>
                      <th className="whitespace-nowrap px-4 py-3.5">Total Used / Limit</th>
                      <th className="whitespace-nowrap px-4 py-3.5">Edit Usage Limit</th>
                      <th className="whitespace-nowrap px-4 py-3.5 text-center">Status</th>
                      <th className="whitespace-nowrap px-5 py-3.5 text-right">Delete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
                    {promos.map((pr) => (
                      <tr key={pr.id} className="align-middle">
                        <td className="whitespace-nowrap px-5 py-4 font-bold" style={{ color: "var(--gold)" }}>
                          {pr.code}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4">
                          {pr.discountType === "FLAT" ? `₹${pr.discountValue} Flat` : `${pr.discountValue}% Off`}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4">₹{pr.minOrder}</td>
                        <td className="whitespace-nowrap px-4 py-4 font-semibold">
                          <span style={{ color: "var(--gold)" }}>{pr.usedCount}</span> / {pr.maxUses}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4">
                          <div className="inline-flex items-center gap-1.5">
                            <input
                              type="number"
                              min={1}
                              defaultValue={pr.maxUses}
                              onBlur={(e) => {
                                const v = Math.max(1, Number(e.target.value) || pr.maxUses);
                                if (v !== pr.maxUses) updatePromo(pr.id, { maxUses: v });
                              }}
                              className="lux-input w-20 rounded px-2.5 py-1 text-xs"
                            />
                            <button
                              onClick={() => updatePromo(pr.id, { maxUses: pr.maxUses + 50 })}
                              className="btn-outline-gold rounded px-2.5 py-1 text-[10px]"
                            >
                              +50
                            </button>
                            <button
                              onClick={() => updatePromo(pr.id, { usedCount: 0 })}
                              className="btn-outline-gold rounded px-2.5 py-1 text-[10px]"
                            >
                              Reset
                            </button>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-center">
                          <button
                            onClick={() => updatePromo(pr.id, { active: !pr.active })}
                            className="rounded-full border px-3 py-1 text-[11px] font-semibold"
                            style={{
                              borderColor: pr.active ? "var(--border-strong)" : "var(--border)",
                              color: pr.active ? "var(--gold)" : "var(--text-muted)",
                            }}
                          >
                            {pr.active ? "Active" : "Paused"}
                          </button>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-right">
                          <button
                            onClick={() => deletePromo(pr.id)}
                            className="rounded-md border border-red-500/40 p-1.5 text-red-400 hover:bg-red-950/40"
                            aria-label="Delete promo"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 5: CUSTOMER DIRECTORY ==================== */}
        {tab === "customers" && (
          <div className="lux-card overflow-hidden rounded-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr
                    className="border-b text-[11px] uppercase tracking-wider"
                    style={{ background: "var(--bg-elevated)", borderColor: "var(--border)", color: "var(--gold)" }}
                  >
                    <th className="px-5 py-3.5">Customer</th>
                    <th className="px-4 py-3.5">Phone & City</th>
                    <th className="whitespace-nowrap px-4 py-3.5 text-center">Account</th>
                    <th className="whitespace-nowrap px-4 py-3.5 text-center">Orders</th>
                    <th className="whitespace-nowrap px-5 py-3.5 text-right">Lifetime Spend</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
                  {customers.map((c) => (
                    <tr key={c.key} className="align-middle">
                      <td className="px-5 py-4">
                        <div className="font-semibold" style={{ color: "var(--gold)" }}>{c.name}</div>
                        <div className="text-xs" style={{ color: "var(--text-muted)" }}>{c.email}</div>
                      </td>
                      <td className="px-4 py-4 text-xs">
                        <div>{c.phone}</div>
                        <div style={{ color: "var(--text-muted)" }}>{c.city}</div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-center">
                        <span
                          className="rounded-full border px-2.5 py-1 text-[11px] font-semibold"
                          style={{ borderColor: c.registered ? "var(--border-strong)" : "var(--border)", color: c.registered ? "var(--gold)" : "var(--text-muted)" }}
                        >
                          {c.registered ? "Registered" : "Guest"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-center font-semibold">{c.ordersCount}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-right font-bold" style={{ color: "var(--gold)" }}>
                        ₹{c.totalSpent}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== TAB 6: CUSTOMER REVIEWS MODERATION ==================== */}
        {tab === "reviews" && (
          <div className="lux-card overflow-hidden rounded-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr
                    className="border-b text-[11px] uppercase tracking-wider"
                    style={{ background: "var(--bg-elevated)", borderColor: "var(--border)", color: "var(--gold)" }}
                  >
                    <th className="px-5 py-3.5">Fragrance</th>
                    <th className="px-4 py-3.5">Customer</th>
                    <th className="px-4 py-3.5">Rating & Review</th>
                    <th className="whitespace-nowrap px-4 py-3.5 text-center">Status</th>
                    <th className="whitespace-nowrap px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
                  {reviews.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-sm" style={{ color: "var(--text-muted)" }}>
                        No customer reviews submitted yet.
                      </td>
                    </tr>
                  ) : (
                    reviews.map((r) => (
                      <tr key={r.id} className="align-middle">
                        <td className="whitespace-nowrap px-5 py-4 font-serif text-base font-semibold" style={{ color: "var(--gold)" }}>
                          {r.product.title}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4">
                          <div className="font-semibold">{r.customerName}</div>
                          <div className="text-xs" style={{ color: "var(--text-muted)" }}>{r.city}</div>
                        </td>
                        <td className="max-w-md px-4 py-4 text-xs">
                          <div className="mb-1 font-bold" style={{ color: "var(--gold)" }}>{"★".repeat(r.rating)}</div>
                          <p style={{ color: "var(--text-muted)" }}>“{r.comment}”</p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-center">
                          <span
                            className="rounded-full border px-3 py-1 text-[11px] font-semibold"
                            style={{
                              borderColor: r.approved ? "var(--border-strong)" : "var(--border)",
                              color: r.approved ? "var(--gold)" : "var(--text-muted)",
                            }}
                          >
                            {r.approved ? "Live" : "Pending"}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => toggleReviewApproval(r.id, !r.approved)}
                              className="btn-outline-gold rounded-md px-3 py-1.5 text-[11px]"
                            >
                              {r.approved ? "Hide" : "Approve"}
                            </button>
                            <button
                              onClick={() => deleteReview(r.id)}
                              className="rounded-md border border-red-500/40 p-1.5 text-red-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ==================== STICKY-HEADER / FOOTER FULL FRAGRANCE EDITOR MODAL ==================== */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveProduct}
            className="lux-card flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl"
            style={{ borderColor: "var(--border-strong)" }}
          >
            {/* Sticky Modal Header */}
            <div
              className="flex items-center justify-between border-b px-6 py-4"
              style={{ background: "var(--bg-elevated)", borderColor: "var(--border)" }}
            >
              <h2 className="font-serif text-2xl sm:text-3xl gold-text">
                {editingId ? `Edit Fragrance: ${form.title}` : "Add New Fragrance"}
              </h2>
              <button type="button" onClick={() => setEditorOpen(false)} style={{ color: "var(--gold)" }}>
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                    Fragrance Name *
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Royal Arabian Oudh"
                    className="lux-input w-full rounded-lg px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                    Collection / Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="lux-input w-full rounded-lg px-3.5 py-2.5 text-sm"
                  >
                    <option value="For Him">For Him</option>
                    <option value="For Her">For Her</option>
                    <option value="Gift Set">Gift Set</option>
                    <option value="Attars">Attars</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                    Concentration
                  </label>
                  <input
                    value={form.concentration}
                    onChange={(e) => setForm({ ...form, concentration: e.target.value })}
                    className="lux-input w-full rounded-lg px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                    Longevity
                  </label>
                  <input
                    value={form.longevity}
                    onChange={(e) => setForm({ ...form, longevity: e.target.value })}
                    className="lux-input w-full rounded-lg px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                  Short Scent Profile
                </label>
                <textarea
                  rows={3}
                  value={form.shortDescription}
                  onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                  className="lux-input w-full rounded-lg px-3.5 py-2.5 text-sm"
                />
              </div>

              {/* Fragrance Notes Pyramid */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                    ▲ Top Notes
                  </label>
                  <textarea
                    rows={3}
                    value={form.topNotes}
                    onChange={(e) => setForm({ ...form, topNotes: e.target.value })}
                    className="lux-input w-full rounded-lg px-3 py-2 text-xs leading-relaxed"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                    ◆ Heart Notes
                  </label>
                  <textarea
                    rows={3}
                    value={form.heartNotes}
                    onChange={(e) => setForm({ ...form, heartNotes: e.target.value })}
                    className="lux-input w-full rounded-lg px-3 py-2 text-xs leading-relaxed"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                    ■ Base Notes
                  </label>
                  <textarea
                    rows={3}
                    value={form.baseNotes}
                    onChange={(e) => setForm({ ...form, baseNotes: e.target.value })}
                    className="lux-input w-full rounded-lg px-3 py-2 text-xs leading-relaxed"
                  />
                </div>
              </div>

              {/* Images Manager */}
              <div className="rounded-xl border p-4" style={{ borderColor: "var(--border)" }}>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                    Product Images ({form.images.length})
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <label className="btn-outline-gold inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px]">
                      <Upload className="h-3.5 w-3.5" /> Upload File
                      <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowGalleryPicker((s) => !s)}
                      className="btn-outline-gold inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px]"
                    >
                      <ImageIcon className="h-3.5 w-3.5" /> Zaheed Gallery
                    </button>
                  </div>
                </div>

                <div className="mb-3 flex gap-2">
                  <input
                    value={customImgUrl}
                    onChange={(e) => setCustomImgUrl(e.target.value)}
                    placeholder="Or paste image URL (/images/zaheed/... or https://...)"
                    className="lux-input flex-1 rounded-lg px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!customImgUrl.trim()) return;
                      setForm((f) => ({ ...f, images: [...f.images, customImgUrl.trim()] }));
                      setCustomImgUrl("");
                    }}
                    className="btn-outline-gold rounded-lg px-4 py-2 text-xs"
                  >
                    Add URL
                  </button>
                </div>

                <div className="flex flex-wrap gap-3">
                  {form.images.map((src, idx) => (
                    <div key={`${src}-${idx}`} className="relative">
                      <img
                        src={src}
                        alt=""
                        className="h-16 w-16 rounded-lg border-2 object-cover"
                        style={{ borderColor: idx === 0 ? "var(--gold)" : "var(--border)" }}
                      />
                      <button
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== idx) }))}
                        className="absolute -right-1.5 -top-1.5 rounded-full bg-red-600 p-0.5 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>

                {showGalleryPicker && (
                  <div className="mt-3 grid max-h-40 grid-cols-6 gap-2 overflow-y-auto border-t pt-3" style={{ borderColor: "var(--border)" }}>
                    {galleryImages.map((src) => (
                      <button
                        type="button"
                        key={src}
                        onClick={() => {
                          if (!form.images.includes(src)) {
                            setForm((f) => ({ ...f, images: [...f.images, src] }));
                          }
                        }}
                        className="overflow-hidden rounded border hover:opacity-80"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <img src={src} alt="" className="aspect-square w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Variants with Labeled Column Headers */}
              <div className="rounded-xl border p-4" style={{ borderColor: "var(--border)" }}>
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--gold)" }}>
                    Bottle Sizes, INR Pricing & Stock
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        variants: [...f.variants, { label: "100 ml", price: 999, compareAtPrice: 1199, stock: 15 }],
                      }))
                    }
                    className="btn-outline-gold rounded-md px-3 py-1 text-[11px]"
                  >
                    + Add Size
                  </button>
                </div>

                <div
                  className="mb-2 grid grid-cols-12 gap-2.5 px-1 text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: "var(--text-muted)" }}
                >
                  <span className="col-span-3">Size Label</span>
                  <span className="col-span-3">Sale Price (₹)</span>
                  <span className="col-span-3">MRP (₹)</span>
                  <span className="col-span-2">Stock Qty</span>
                  <span className="col-span-1 text-center">Del</span>
                </div>

                <div className="space-y-2.5">
                  {form.variants.map((v, vi) => (
                    <div key={vi} className="grid grid-cols-12 items-center gap-2.5">
                      <input
                        value={v.label}
                        onChange={(e) => {
                          const next = [...form.variants];
                          next[vi] = { ...next[vi], label: e.target.value };
                          setForm({ ...form, variants: next });
                        }}
                        className="lux-input col-span-3 rounded-lg px-3 py-2 text-xs"
                      />
                      <input
                        type="number"
                        value={v.price}
                        onChange={(e) => {
                          const next = [...form.variants];
                          next[vi] = { ...next[vi], price: Number(e.target.value) };
                          setForm({ ...form, variants: next });
                        }}
                        className="lux-input col-span-3 rounded-lg px-3 py-2 text-xs"
                      />
                      <input
                        type="number"
                        value={v.compareAtPrice ?? ""}
                        onChange={(e) => {
                          const next = [...form.variants];
                          next[vi] = { ...next[vi], compareAtPrice: e.target.value ? Number(e.target.value) : null };
                          setForm({ ...form, variants: next });
                        }}
                        className="lux-input col-span-3 rounded-lg px-3 py-2 text-xs"
                      />
                      <input
                        type="number"
                        min={0}
                        value={v.stock}
                        onChange={(e) => {
                          const next = [...form.variants];
                          next[vi] = { ...next[vi], stock: Number(e.target.value) };
                          setForm({ ...form, variants: next });
                        }}
                        className="lux-input col-span-2 rounded-lg px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((f) => ({
                            ...f,
                            variants: f.variants.length > 1 ? f.variants.filter((_, i) => i !== vi) : f.variants,
                          }))
                        }
                        className="col-span-1 flex justify-center text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-xs">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  />
                  Featured on Homepage
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  />
                  Visible on Customer Storefront
                </label>
              </div>
            </div>

            {/* Sticky Modal Footer */}
            <div
              className="flex justify-end gap-3 border-t px-6 py-4"
              style={{ background: "var(--bg-elevated)", borderColor: "var(--border)" }}
            >
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="btn-outline-gold rounded-lg px-5 py-2.5 text-xs"
              >
                Cancel
              </button>
              <button type="submit" disabled={savingProduct} className="btn-gold rounded-lg px-6 py-2.5 text-xs">
                {savingProduct ? "Saving..." : "Save & Sync to Live Storefront"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
