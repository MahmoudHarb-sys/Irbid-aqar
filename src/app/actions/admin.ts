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

// Companies collected from Google Maps / irbid-now.com (Dec 2026). They go in hidden
// ("بانتظار التفعيل") under a placeholder account that can't log in; the admin calls each
// company, then activates it. Running it twice skips companies already added.
const IMPORT_PREFIX = "import:";

export async function importCollectedCompaniesAction() {
  await requireAdmin();
  const { default: rows } = await import("@/data/irbid-companies.json");
  const bcrypt = (await import("bcryptjs")).default;
  const { randomBytes } = await import("crypto");
  const existing = await db.company.findMany({ select: { name: true, phone: true } });
  const seen = new Set(existing.flatMap((c) => [c.name.trim(), c.phone.trim()]));
  for (const r of rows as { name: string; description: string; city: string; phone: string; whatsapp: string; source_url: string }[]) {
    if (!r.name || !r.phone || seen.has(r.name) || seen.has(r.phone)) continue;
    seen.add(r.name);
    seen.add(r.phone);
    await db.user.create({
      data: {
        name: r.name,
        phone: IMPORT_PREFIX + r.phone,
        password: await bcrypt.hash(randomBytes(24).toString("hex"), 10),
        role: "COMPANY",
        company: { create: { name: r.name, description: r.description, city: r.city || "إربد", phone: r.phone, whatsapp: r.whatsapp, approved: false, verified: false } },
      },
    });
  }
  revalidatePath("/admin");
  revalidatePath("/companies");
}

// Only for imported companies with no listings: removes the company and its placeholder account.
export async function deleteImportedCompanyAction(fd: FormData) {
  await requireAdmin();
  const c = await db.company.findUniqueOrThrow({ where: { id: String(fd.get("id")) }, include: { user: true, _count: { select: { listings: true } } } });
  if (!c.user.phone.startsWith(IMPORT_PREFIX) || c._count.listings > 0) throw new Error("not an imported company");
  await db.user.delete({ where: { id: c.userId } });
  revalidatePath("/admin");
  revalidatePath("/companies");
}
