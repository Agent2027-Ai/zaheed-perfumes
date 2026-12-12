import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin login required" }, { status: 401 });
  }
  const dirs = [
    { dir: path.join(process.cwd(), "public", "images", "zaheed"), prefix: "/images/zaheed" },
    { dir: path.join(process.cwd(), "public", "images", "uploads"), prefix: "/images/uploads" },
  ];
  const images: string[] = [];
  for (const { dir, prefix } of dirs) {
    try {
      const files = await fs.readdir(dir);
      for (const f of files) {
        if (/\.(png|jpe?g|webp|avif)$/i.test(f)) {
          images.push(`${prefix}/${f}`);
        }
      }
    } catch {
      // folder may not exist yet
    }
  }
  return NextResponse.json({ images });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin login required" }, { status: 401 });
  }
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "No image file provided" }, { status: 400 });
    }
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext = path.extname(file.name) || ".png";
    const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 40) || "image" + ext}`;
    const uploadDir = path.join(process.cwd(), "public", "images", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, safeName), buffer);

    return NextResponse.json({ url: `/images/uploads/${safeName}` }, { status: 201 });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Failed to upload image" }, { status: 500 });
  }
}
