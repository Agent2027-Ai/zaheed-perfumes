import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { productId, variantName, contact } = await req.json();
    const cleanContact = String(contact || "").trim();
    if (!productId || !cleanContact) {
      return NextResponse.json({ error: "Please enter your phone or email" }, { status: 400 });
    }
    const alert = await prisma.restockAlert.create({
      data: {
        productId: String(productId),
        variantName: String(variantName || "Standard"),
        contact: cleanContact,
      },
    });
    return NextResponse.json({ alert, message: "We'll notify you as soon as this bottle is back in stock!" }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not save alert" }, { status: 500 });
  }
}
