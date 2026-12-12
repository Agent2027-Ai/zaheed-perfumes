import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin login required" }, { status: 401 });
  }

  const [users, orders] = await Promise.all([
    prisma.user.findMany({
      where: { role: "CUSTOMER" },
      select: { id: true, name: true, email: true, phone: true, city: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const map = new Map<
    string,
    {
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
  >();

  for (const u of users) {
    const key = u.email.toLowerCase();
    map.set(key, {
      key,
      name: u.name,
      email: u.email,
      phone: u.phone || "N/A",
      city: u.city || "Mumbai",
      registered: true,
      ordersCount: 0,
      totalSpent: 0,
      lastOrderAt: null,
    });
  }

  for (const o of orders) {
    const key = (o.customerEmail || o.customerPhone || o.id).toLowerCase();
    const cur = map.get(key) || {
      key,
      name: o.customerName,
      email: o.customerEmail,
      phone: o.customerPhone,
      city: o.city,
      registered: false,
      ordersCount: 0,
      totalSpent: 0,
      lastOrderAt: null,
    };
    cur.ordersCount += 1;
    if (o.orderStatus !== "CANCELLED") cur.totalSpent += o.totalAmount;
    const iso = o.createdAt.toISOString();
    if (!cur.lastOrderAt || iso > cur.lastOrderAt) cur.lastOrderAt = iso;
    map.set(key, cur);
  }

  const customers = Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  return NextResponse.json({ customers });
}
