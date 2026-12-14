"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { CATEGORIES, PURPOSES, normalizePhone } from "@/lib/constants";

export type RequestState = { ok?: boolean; error?: string };

const schema = z.object({
  name: z.string().trim().max(60).default(""),
  phone: z.string().transform(normalizePhone).refine((p) => /^07[789]\d{7}$/.test(p), "اكتب رقم موبايل أردني صحيح (07XXXXXXXX)"),
  purpose: z.enum(Object.keys(PURPOSES) as [string, ...string[]]).optional().catch(undefined),
  category: z.enum(Object.keys(CATEGORIES) as [string, ...string[]]).optional().catch(undefined),
  neighborhood: z.string().trim().max(80).optional().catch(undefined),
  rooms: z.preprocess((v) => (v ? Number(v) : undefined), z.number().int().min(1).max(10).optional()).catch(undefined),
  priceLabel: z.string().trim().max(60).optional().catch(undefined),
  note: z.string().trim().max(300).default(""),
});

export async function saveSearchRequestAction(_: RequestState, fd: FormData): Promise<RequestState> {
  const raw = Object.fromEntries([...fd.entries()].filter(([, v]) => v !== "").map(([k, v]) => [k, String(v)]));
  const r = schema.safeParse(raw);
  if (!r.success) return { error: r.error.issues[0]?.message ?? "في خطأ بالمعلومات" };
  await db.searchRequest.create({ data: r.data });
  return { ok: true };
}

export async function toggleRequestHandledAction(fd: FormData) {
  const u = await getUser();
  if (u?.role !== "ADMIN") throw new Error("forbidden");
  const id = String(fd.get("id"));
  const r = await db.searchRequest.findUniqueOrThrow({ where: { id } });
  await db.searchRequest.update({ where: { id }, data: { handled: !r.handled } });
  revalidatePath("/admin");
}
