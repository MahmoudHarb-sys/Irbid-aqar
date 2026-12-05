import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { getUser } from "@/lib/auth";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");
const ALLOWED: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "سجّل دخول أول" }, { status: 401 });
  const fd = await req.formData();
  const files = fd.getAll("files").filter((f): f is File => f instanceof File);
  await mkdir(UPLOAD_DIR, { recursive: true });
  const urls: string[] = [];
  for (const f of files.slice(0, 15)) {
    const ext = ALLOWED[f.type];
    if (!ext) continue;
    if (f.size > 8 * 1024 * 1024) return NextResponse.json({ error: "حجم الصورة أكبر من 8 ميغا" }, { status: 400 });
    const name = `${crypto.randomUUID()}.${ext}`;
    await writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await f.arrayBuffer()));
    urls.push(`/api/files/${name}`);
  }
  return NextResponse.json({ urls });
}
