import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { put } from "@vercel/blob";
import { getUser } from "@/lib/auth";
import { blobEnabled, blobToken } from "@/lib/blob";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");
const ALLOWED: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

/** Saves to Vercel Blob when a Blob store is linked (live site), otherwise to ./uploads (local testing). */
async function save(name: string, f: File): Promise<string> {
  if (blobEnabled()) {
    const token = blobToken(); // undefined with OIDC: the SDK finds its own credentials
    const blob = await put(`listings/${name}`, f, { access: "public", contentType: f.type, ...(token ? { token } : {}) });
    return blob.url;
  }
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await f.arrayBuffer()));
  return `/api/files/${name}`;
}

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "سجّل دخول أول" }, { status: 401 });
  if (process.env.VERCEL && !blobEnabled())
    return NextResponse.json({ error: "رفع الصور لسا مش مفعّل على الموقع (لازم تنربط مساحة Blob بالمشروع)" }, { status: 503 });
  const fd = await req.formData();
  const files = fd.getAll("files").filter((f): f is File => f instanceof File);
  const urls: string[] = [];
  for (const f of files.slice(0, 15)) {
    const ext = ALLOWED[f.type];
    if (!ext) continue;
    if (f.size > 8 * 1024 * 1024) return NextResponse.json({ error: "حجم الصورة أكبر من 8 ميغا" }, { status: 400 });
    try {
      urls.push(await save(`${crypto.randomUUID()}.${ext}`, f));
    } catch (e) {
      console.error("upload failed", e);
      // the admin sees the technical reason, to help fix it; everyone else gets a plain message
      const detail = user.role === "ADMIN" ? ` (${(e as Error).message?.slice(0, 200)})` : "";
      return NextResponse.json({ error: "ما قدرنا نحفظ الصورة، جرّب كمان مرة" + detail }, { status: 500 });
    }
  }
  return NextResponse.json({ urls });
}
