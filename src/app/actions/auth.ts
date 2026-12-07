"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSession, destroySession, getUser } from "@/lib/auth";
import { normalizePhone } from "@/lib/constants";

export type FormState = { error?: string } | undefined;

const phoneRe = /^07[789]\d{7}$/;

export async function registerAction(_: FormState, fd: FormData): Promise<FormState> {
  const schema = z.object({
    name: z.string().trim().min(2, "اكتب الاسم"),
    phone: z.string().transform(normalizePhone).refine((p) => phoneRe.test(p), "رقم الموبايل لازم يكون أردني (07XXXXXXXX)"),
    password: z.string().min(6, "كلمة السر 6 أحرف على الأقل"),
    accountType: z.enum(["OWNER", "COMPANY"]),
    companyName: z.string().trim().optional(),
    companyDescription: z.string().trim().optional(),
  });
  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  if (d.accountType === "COMPANY" && !d.companyName) return { error: "اكتب اسم الشركة أو الإسكان" };

  if (await db.user.findUnique({ where: { phone: d.phone } })) return { error: "هاد الرقم مسجّل من قبل، جرّب تسجيل الدخول" };

  // the first account created while no admin exists becomes the admin (owner of the platform)
  const noAdmin = (await db.user.count({ where: { role: "ADMIN" } })) === 0;
  const user = await db.user.create({
    data: {
      name: d.name,
      phone: d.phone,
      password: await bcrypt.hash(d.password, 10),
      role: noAdmin ? "ADMIN" : d.accountType,
      company:
        !noAdmin && d.accountType === "COMPANY"
          ? { create: { name: d.companyName!, description: d.companyDescription ?? "", phone: d.phone, whatsapp: d.phone } }
          : undefined,
    },
  });
  await createSession(user.id);
  redirect(noAdmin ? "/admin" : "/dashboard?welcome=1");
}

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  const phone = normalizePhone(String(fd.get("phone") ?? ""));
  const password = String(fd.get("password") ?? "");
  const user = await db.user.findUnique({ where: { phone } });
  if (!user || !(await bcrypt.compare(password, user.password))) return { error: "الرقم أو كلمة السر غلط" };
  await createSession(user.id);
  redirect(user.role === "ADMIN" ? "/admin" : "/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

/** حذف الحساب نهائياً (مطلوب من آبل وجوجل لأي تطبيق فيه تسجيل حسابات) */
export async function deleteAccountAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user) redirect("/login");
  const password = String(fd.get("password") ?? "");
  const full = await db.user.findUnique({ where: { id: user.id } });
  if (!full || !(await bcrypt.compare(password, full.password))) return { error: "كلمة السر غلط" };
  if (full.role === "ADMIN" && (await db.user.count({ where: { role: "ADMIN" } })) <= 1)
    return { error: "إنت المدير الوحيد للمنصة، ما بتقدر تحذف هاد الحساب" };
  // الإعلانات وبيانات الشركة بتنحذف معه تلقائياً (onDelete: Cascade)
  await db.user.delete({ where: { id: user.id } });
  await destroySession();
  redirect("/");
}
