"use client";
import { useActionState } from "react";
import type { Company } from "@prisma/client";
import { updateCompanyAction } from "@/app/actions/listings";

export default function CompanyForm({ company }: { company: Company }) {
  const [state, action, pending] = useActionState(updateCompanyAction, undefined);
  return (
    <form action={action} className="card space-y-3 p-5">
      <h2 className="font-extrabold">بيانات الشركة</h2>
      <div><label className="label">الاسم</label><input name="name" defaultValue={company.name} className="input" /></div>
      <div><label className="label">النبذة</label><textarea name="description" defaultValue={company.description} rows={3} className="input" /></div>
      <div><label className="label">رقم الواتساب لاستقبال الزباين</label><input name="whatsapp" defaultValue={company.whatsapp} className="input" /></div>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state && !state.error && <p className="text-sm text-brand-600">تم الحفظ ✔</p>}
      <button disabled={pending} className="btn-primary">حفظ</button>
    </form>
  );
}
