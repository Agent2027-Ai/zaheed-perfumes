import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const SECRET = process.env.AUTH_SECRET || "zaheed-perfumes-super-secret-jwt-key-2026";

export async function POST(req: Request) {
  try {
    const { token, newPassword } = await req.json();
    if (!token || !newPassword || String(newPassword).length < 6) {
      return NextResponse.json({ error: "Valid reset code and 6+ character password required" }, { status: 400 });
    }

    const [payload, sig] = String(token).split(".");
    if (!payload || !sig) {
      return NextResponse.json({ error: "Invalid reset code" }, { status: 400 });
    }
    const expected = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
      return NextResponse.json({ error: "Invalid reset code" }, { status: 400 });
    }

    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { email: string; exp: number };
    if (data.exp < Date.now()) {
      return NextResponse.json({ error: "Reset code expired. Request a new one." }, { status: 400 });
    }

    const hashed = await bcrypt.hash(String(newPassword), 10);
    await prisma.user.update({
      where: { email: data.email },
      data: { password: hashed },
    });

    return NextResponse.json({ ok: true, message: "Password updated! You can now sign in." });
  } catch {
    return NextResponse.json({ error: "Failed to reset password" }, { status: 500 });
  }
}
