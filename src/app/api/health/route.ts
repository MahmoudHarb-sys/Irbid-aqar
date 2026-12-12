import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { blobToken, blobTokenNames } from "@/lib/blob";

export const dynamic = "force-dynamic";

// Quick status check for the live site: is the database connected and are the tables there?
// Shows only yes/no flags and an error code, never connection details.
export async function GET() {
  const env = {
    database: Boolean(process.env.DATABASE_URL),
    databaseUnpooled: Boolean(process.env.DATABASE_URL_UNPOOLED),
    blob: Boolean(blobToken()),
    blobVars: blobTokenNames(), // names only, never values
  };
  try {
    const users = await db.user.count();
    return NextResponse.json({ ok: true, env, users });
  } catch (e) {
    const err = e as { code?: string; name?: string; message?: string };
    const hint = (err.message ?? "").split("\n").find((l) => /table|does not exist|connect|authentication|URL/i.test(l))?.slice(0, 160);
    return NextResponse.json({ ok: false, env, error: err.code ?? err.name, hint }, { status: 500 });
  }
}
