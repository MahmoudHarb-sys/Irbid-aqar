import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { existsSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import crypto from "crypto";
import { db } from "./db";

const COOKIE = "darna_session";

// Uses AUTH_SECRET if set; otherwise creates a random one once and keeps it in .auth-secret
let cached: Uint8Array | null = null;
function secret() {
  if (cached) return cached;
  let s = process.env.AUTH_SECRET;
  if (!s && process.env.VERCEL && process.env.DATABASE_URL) {
    // Vercel can't keep files between requests: derive a stable secret from the (private) database URL instead
    s = crypto.createHash("sha256").update("darna-auth:" + process.env.DATABASE_URL).digest("hex");
  }
  if (!s) {
    const file = path.join(process.cwd(), ".auth-secret");
    if (existsSync(file)) s = readFileSync(file, "utf8").trim();
    else {
      s = crypto.randomBytes(48).toString("hex");
      writeFileSync(file, s, { mode: 0o600 });
    }
  }
  cached = new TextEncoder().encode(s);
  return cached;
}

export async function createSession(userId: string) {
  const token = await new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function getUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub) return null;
    return await db.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, name: true, phone: true, role: true, company: true },
    });
  } catch {
    return null;
  }
}

export type SessionUser = NonNullable<Awaited<ReturnType<typeof getUser>>>;
