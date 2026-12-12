import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";

const SECRET = process.env.AUTH_SECRET || "zaheed-perfumes-super-secret-jwt-key-2026";

function createResetToken(email: string) {
  const payload = Buffer.from(
    JSON.stringify({ email: email.toLowerCase(), exp: Date.now() + 1000 * 60 * 15 })
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    const clean = String(email || "").trim().toLowerCase();
    if (!clean) return NextResponse.json({ error: "Enter your email address" }, { status: 400 });

    const user = await prisma.user.findUnique({ where: { email: clean } });
    if (!user) {
      return NextResponse.json({ error: "No account found with this email" }, { status: 404 });
    }

    const token = createResetToken(user.email);
    const sent = await sendEmail({
      to: user.email,
      subject: "Reset Your Password | Zaheed Perfumes",
      html: `<p>Hi ${user.name},</p><p>Use this 15-minute reset code on the Account page to set a new password:</p><p><strong>${token}</strong></p>`,
    });

    return NextResponse.json({
      ok: true,
      message: sent.sent
        ? "Reset code sent to your email."
        : "Email service is in local preview mode — use the reset code below to set your new password.",
      // Return previewToken only when live RESEND_API_KEY is not configured
      previewToken: sent.sent ? undefined : token,
    });
  } catch {
    return NextResponse.json({ error: "Could not process password reset" }, { status: 500 });
  }
}
