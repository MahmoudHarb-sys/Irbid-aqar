"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";

async function requireAdmin() {
  const u = await getUser();
  if (u?.role !== "ADMIN") throw new Error("forbidden");
}

export async function setListingStatusAction(fd: FormData) {
  await requireAdmin();
  await db.listing.update({ where: { id: String(fd.get("id")) }, data: { status: String(fd.get("status")) } });
  revalidatePath("/admin");
}

export async function toggleFeaturedAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const l = await db.listing.findUniqueOrThrow({ where: { id } });
  await db.listing.update({ where: { id }, data: { featured: !l.featured } });
  revalidatePath("/admin");
}

export async function setCompanyAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const field = String(fd.get("field"));
  const c = await db.company.findUniqueOrThrow({ where: { id } });
  if (field === "approved") await db.company.update({ where: { id }, data: { approved: !c.approved } });
  if (field === "verified") await db.company.update({ where: { id }, data: { verified: !c.verified } });
  revalidatePath("/admin");
}

export async function toggleParcelVerifiedAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const l = await db.listing.findUniqueOrThrow({ where: { id } });
  await db.listing.update({ where: { id }, data: { parcelVerified: !l.parcelVerified } });
  revalidatePath("/admin");
}
