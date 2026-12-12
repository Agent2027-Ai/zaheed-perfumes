import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin login required" }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const body = await req.json();
    const data: Record<string, unknown> = {};
    if (body.orderStatus) data.orderStatus = String(body.orderStatus);
    if (body.paymentStatus) data.paymentStatus = String(body.paymentStatus);

    const order = await prisma.order.update({
      where: { id },
      data,
      include: { items: true },
    });
    return NextResponse.json({ order });
  } catch {
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}
