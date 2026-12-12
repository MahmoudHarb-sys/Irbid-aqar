import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { get, list } from "@vercel/blob";
import { getVercelOidcToken } from "@vercel/oidc";
import { blobEnabled, blobToken, blobTokenNames, putBlob } from "@/lib/blob";

export const dynamic = "force-dynamic";

// Quick status check for the live site: is the database connected and are the tables there?
// Shows only yes/no flags and an error code, never connection details.
export async function GET() {
  const env = {
    database: Boolean(process.env.DATABASE_URL),
    databaseUnpooled: Boolean(process.env.DATABASE_URL_UNPOOLED),
    blob: blobEnabled(),
    blobVars: blobTokenNames(), // names only, never values
  };
  // read-only Blob check (lists at most one file): reports whether the photo storage accepts our credentials
  let blobCheck: string = "skipped";
  if (blobEnabled()) {
    const oidc = await getVercelOidcToken().then((t) => Boolean(t), () => false);
    try {
      const token = blobToken();
      await list({ limit: 1, ...(token ? { token } : {}) });
      // tiny write check: always the same file, overwritten each time
      const url = await putBlob("healthcheck/ping.txt", "ok", "text/plain", true);
      const priv = url.startsWith("/api/img/");
      const read = priv ? await get("healthcheck/ping.txt", { access: "private", ...(token ? { token } : {}) }) : null;
      blobCheck = `ok (oidc token: ${oidc}, ${priv ? "private" : "public"} store${priv ? `, read back: ${read?.statusCode}` : ""})`;
    } catch (e) {
      blobCheck = `error (oidc token: ${oidc}): ${(e as Error).message?.slice(0, 200)}`;
    }
  }
  try {
    const users = await db.user.count();
    return NextResponse.json({ ok: true, env, blobCheck, users });
  } catch (e) {
    const err = e as { code?: string; name?: string; message?: string };
    const hint = (err.message ?? "").split("\n").find((l) => /table|does not exist|connect|authentication|URL/i.test(l))?.slice(0, 160);
    return NextResponse.json({ ok: false, env, blobCheck, error: err.code ?? err.name, hint }, { status: 500 });
  }
}
