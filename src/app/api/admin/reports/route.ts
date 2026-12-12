import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

function fmtLocal(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export async function GET(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin login required" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("mode") || "monthly"; // single | range | weekly | monthly
  const dateParam = searchParams.get("date"); // YYYY-MM-DD
  const fromParam = searchParams.get("from"); // YYYY-MM-DD
  const toParam = searchParams.get("to"); // YYYY-MM-DD
  const monthParam = searchParams.get("month"); // YYYY-MM

  const now = new Date();
  let start = new Date(now);
  let end = new Date(now);

  if (mode === "single") {
    const d = dateParam ? new Date(`${dateParam}T00:00:00`) : new Date(now);
    start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
    end = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
  } else if (mode === "range") {
    const f = fromParam ? new Date(`${fromParam}T00:00:00`) : new Date(now.getTime() - 7 * 86400000);
    const t = toParam ? new Date(`${toParam}T23:59:59.999`) : new Date(now);
    start = new Date(f.getFullYear(), f.getMonth(), f.getDate(), 0, 0, 0, 0);
    end = new Date(t.getFullYear(), t.getMonth(), t.getDate(), 23, 59, 59, 999);
  } else if (mode === "weekly") {
    end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    start = new Date(end.getTime() - 6 * 86400000);
    start.setHours(0, 0, 0, 0);
  } else {
    // monthly
    if (monthParam && /^\d{4}-\d{2}$/.test(monthParam)) {
      const [yr, mo] = monthParam.split("-").map(Number);
      start = new Date(yr, mo - 1, 1, 0, 0, 0, 0);
      end = new Date(yr, mo, 0, 23, 59, 59, 999);
    } else {
      start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    }
  }

  const orders = await prisma.order.findMany({
    where: {
      createdAt: { gte: start, lte: end },
      orderStatus: { not: "CANCELLED" },
    },
    include: { items: true },
    orderBy: { createdAt: "asc" },
  });

  const totalRevenue = orders.reduce((s, o) => s + o.totalAmount, 0);
  const totalOrders = orders.length;
  const totalDiscount = orders.reduce((s, o) => s + o.discountAmount, 0);
  const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

  const razorpayOrders = orders.filter((o) => o.paymentMethod === "RAZORPAY");
  const codOrders = orders.filter((o) => o.paymentMethod === "COD");
  const razorpayRevenue = razorpayOrders.reduce((s, o) => s + o.totalAmount, 0);
  const codRevenue = codOrders.reduce((s, o) => s + o.totalAmount, 0);

  // Daily breakdown
  const dayMap = new Map<string, { date: string; revenue: number; orders: number }>();
  for (const o of orders) {
    const key = o.createdAt.toISOString().slice(0, 10);
    const cur = dayMap.get(key) || { date: key, revenue: 0, orders: 0 };
    cur.revenue += o.totalAmount;
    cur.orders += 1;
    dayMap.set(key, cur);
  }

  // Top products
  const prodMap = new Map<string, { name: string; units: number; revenue: number }>();
  for (const o of orders) {
    for (const it of o.items) {
      const cur = prodMap.get(it.productName) || { name: it.productName, units: 0, revenue: 0 };
      cur.units += it.quantity;
      cur.revenue += it.unitPrice * it.quantity;
      prodMap.set(it.productName, cur);
    }
  }

  const topProducts = Array.from(prodMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 6);
  const dailySeries = Array.from(dayMap.values()).sort((a, b) => a.date.localeCompare(b.date));

  return NextResponse.json({
    mode,
    start: fmtLocal(start),
    end: fmtLocal(end),
    summary: {
      totalRevenue,
      totalOrders,
      totalDiscount,
      avgOrderValue,
      razorpayCount: razorpayOrders.length,
      razorpayRevenue,
      codCount: codOrders.length,
      codRevenue,
    },
    dailySeries,
    topProducts,
    orders,
  });
}
