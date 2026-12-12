import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { name, email, phone, password } = await req.json();
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!name || !cleanEmail || !password || String(password).length < 6) {
      return NextResponse.json({ error: "Name, email, and a 6+ character password are required" }, { status: 400 });
    }
    const existing = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }
    const hashed = await bcrypt.hash(String(password), 10);
    const user = await prisma.user.create({
      data: {
        name: String(name).trim(),
        email: cleanEmail,
        phone: phone ? String(phone).trim() : null,
        password: hashed,
        role: "CUSTOMER",
      },
    });
    await setSessionCookie({ id: user.id, role: user.role, email: user.email, name: user.name });
    return NextResponse.json(
      { user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role } },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
