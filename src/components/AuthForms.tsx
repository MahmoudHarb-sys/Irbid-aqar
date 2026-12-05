"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import { loginAction, registerAction } from "@/app/actions/auth";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, undefined);
  return (
    <form action={action} className="card mx-auto mt-10 max-w-md space-y-4 p-6">
      <h1 className="text-2xl font-extrabold">تسجيل الدخول</h1>
      <div><label className="label">رقم الموبايل</label><input name="phone" inputMode="tel" placeholder="07XXXXXXXX" className="input" required /></div>
      <div><label className="label">كلمة السر</label><input name="password" type="password" className="input" required /></div>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button disabled={pending} className="btn-primary w-full">{pending ? "..." : "دخول"}</button>
      <p className="text-center text-sm">ما عندك حساب؟ <Link href="/register" className="font-bold text-brand-600">سجّل مجاناً</Link></p>
    </form>
  );
}

export function RegisterForm({ defaultType }: { defaultType: "OWNER" | "COMPANY" }) {
  const [state, action, pending] = useActionState(registerAction, undefined);
  const [type, setType] = useState(defaultType);
  return (
    <form action={action} className="card mx-auto mt-10 max-w-md space-y-4 p-6">
      <h1 className="text-2xl font-extrabold">حساب جديد (مجاني)</h1>
      <input type="hidden" name="accountType" value={type} />
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-stone-100 p-1">
        {(["COMPANY", "OWNER"] as const).map((t) => (
          <button type="button" key={t} onClick={() => setType(t)} className={`rounded-lg py-2 text-sm font-bold ${type === t ? "bg-white shadow" : "text-stone-500"}`}>
            {t === "COMPANY" ? "إسكان / شركة" : "مالك عقار"}
          </button>
        ))}
      </div>
      {type === "COMPANY" && (
        <>
          <div><label className="label">اسم الإسكان أو الشركة</label><input name="companyName" className="input" required /></div>
          <div><label className="label">نبذة قصيرة (اختياري)</label><textarea name="companyDescription" rows={2} className="input" placeholder="مثال: إسكانات في الحي الشرقي منذ 2010" /></div>
        </>
      )}
      <div><label className="label">{type === "COMPANY" ? "اسم المسؤول" : "الاسم"}</label><input name="name" className="input" required /></div>
      <div><label className="label">رقم الموبايل (واتساب)</label><input name="phone" inputMode="tel" placeholder="07XXXXXXXX" className="input" required /></div>
      <div><label className="label">كلمة السر</label><input name="password" type="password" minLength={6} className="input" required /></div>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button disabled={pending} className="btn-primary w-full">{pending ? "..." : "إنشاء الحساب"}</button>
      <p className="text-center text-sm">عندك حساب؟ <Link href="/login" className="font-bold text-brand-600">ادخل</Link></p>
    </form>
  );
}
