import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  const { listingId, channel } = await req.json().catch(() => ({}));
  if (typeof listingId !== "string" || !["WHATSAPP", "CALL"].includes(channel)) return NextResponse.json({ ok: false }, { status: 400 });
  await db.lead.create({ data: { listingId, channel } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
