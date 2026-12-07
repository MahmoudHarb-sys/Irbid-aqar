"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { CATEGORIES, CITIES, PURPOSES, parseLatLng } from "@/lib/constants";
import type { FormState } from "./auth";

const optInt = z.preprocess((v) => (v === "" || v == null ? undefined : Number(v)), z.number().int().min(0).optional());

const optStr = z.preprocess((v) => (typeof v === "string" && v.trim() ? v.trim().slice(0, 120) : null), z.string().nullable());

const listingSchema = z.object({
  title: z.string().trim().min(5, "العنوان قصير، وضّح أكثر (مثال: شقة طابق ثاني 150م قرب اليرموك)"),
  description: z.string().trim().default(""),
  purpose: z.enum(Object.keys(PURPOSES) as [string, ...string[]]),
  category: z.enum(Object.keys(CATEGORIES) as [string, ...string[]]),
  price: z.preprocess((v) => Number(v), z.number().int().positive("اكتب السعر بالدينار")),
  rentPeriod: z.string().optional(),
  city: z.string().refine((c) => c in CITIES, "اختار المدينة"),
  neighborhood: z.string().min(1, "اختار المنطقة"),
  area: optInt,
  rooms: optInt,
  baths: optInt,
  floor: z.string().optional(),
  furnished: z.preprocess((v) => v === "on", z.boolean()),
  images: z.string().default("[]"),
  landDirectorate: optStr,
  landVillage: optStr,
  landBasin: optStr,
  landHay: optStr,
  landParcel: optStr,
  landZoning: optStr,
  location: optStr,
});

export async function saveListingAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user) redirect("/login");
  const parsed = listingSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  let images: string[] = [];
  try {
    images = (JSON.parse(d.images) as unknown[]).filter((x): x is string => typeof x === "string").slice(0, 15);
  } catch {}
  if (images.length === 0) return { error: "أضف صورة وحدة على الأقل، الإعلانات اللي فيها صور بتجيب زباين أكثر بكثير" };

  const isLand = d.category === "LAND";
  const loc = parseLatLng(d.location);
  if (isLand && d.location && !loc) return { error: "الإحداثيات مش واضحة، الصق رابط جوجل ماب أو اكتبها هيك: 32.5556, 35.8500" };
  const { location: _location, landDirectorate, landVillage, landBasin, landHay, landParcel, landZoning, ...rest } = d;
  void _location;
  const land = isLand
    ? { landDirectorate, landVillage, landBasin, landHay, landParcel, landZoning, lat: loc?.lat ?? null, lng: loc?.lng ?? null }
    : { landDirectorate: null, landVillage: null, landBasin: null, landHay: null, landParcel: null, landZoning: null, lat: null, lng: null };

  const data = {
    ...rest,
    ...land,
    ...(isLand ? { rooms: null, baths: null, furnished: false } : {}),
    images: JSON.stringify(images),
    rentPeriod: d.purpose === "RENT" ? d.rentPeriod || "MONTHLY" : null,
    floor: isLand ? null : d.floor || null,
  };
  const id = fd.get("id") ? String(fd.get("id")) : null;
  if (id) {
    const existing = await db.listing.findUnique({ where: { id } });
    if (!existing || (existing.userId !== user.id && user.role !== "ADMIN")) return { error: "ما عندك صلاحية" };
    // any edit by a non-admin goes back to review
    const parcelChanged = (["landVillage", "landBasin", "landHay", "landParcel"] as const).some((k) => existing[k] !== data[k]);
    await db.listing.update({
      where: { id },
      data: { ...data, status: user.role === "ADMIN" ? existing.status : "PENDING", parcelVerified: parcelChanged ? false : existing.parcelVerified },
    });
  } else {
    await db.listing.create({
      data: {
        ...data,
        userId: user.id,
        companyId: user.company?.id ?? null,
        status: user.role === "ADMIN" ? "APPROVED" : "PENDING",
      },
    });
  }
  revalidatePath("/dashboard");
  redirect("/dashboard?saved=1");
}

export async function markSoldAction(fd: FormData) {
  const user = await getUser();
  const id = String(fd.get("id"));
  const l = await db.listing.findUnique({ where: { id } });
  if (!user || !l || (l.userId !== user.id && user.role !== "ADMIN")) return;
  await db.listing.update({ where: { id }, data: { status: "SOLD" } });
  revalidatePath("/dashboard");
}

export async function deleteListingAction(fd: FormData) {
  const user = await getUser();
  const id = String(fd.get("id"));
  const l = await db.listing.findUnique({ where: { id } });
  if (!user || !l || (l.userId !== user.id && user.role !== "ADMIN")) return;
  await db.listing.delete({ where: { id } });
  revalidatePath("/dashboard");
}

export async function updateCompanyAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user?.company) return { error: "ما في شركة مرتبطة بحسابك" };
  const schema = z.object({
    name: z.string().trim().min(2),
    description: z.string().trim(),
    whatsapp: z.string().trim().min(9, "رقم الواتساب غلط"),
    logo: z.string().optional(),
  });
  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  await db.company.update({ where: { id: user.company.id }, data: { ...parsed.data, logo: parsed.data.logo || null } });
  revalidatePath("/dashboard");
  return { error: undefined };
}
