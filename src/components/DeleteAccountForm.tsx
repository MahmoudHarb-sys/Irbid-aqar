"use client";
import { useActionState, useState } from "react";
import { deleteAccountAction } from "@/app/actions/auth";

export default function DeleteAccountForm() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(deleteAccountAction, undefined);
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="text-sm text-red-600 underline">
        حذف حسابي
      </button>
    );
  return (
    <form action={action} className="card space-y-3 border-red-200 p-5">
      <h2 className="font-extrabold text-red-700">حذف الحساب نهائياً</h2>
      <p className="text-sm text-stone-600">رح ينحذف حسابك وكل إعلاناتك وبيانات شركتك، وما بنقدر نرجعهم. اكتب كلمة السر للتأكيد.</p>
      <input name="password" type="password" className="input" placeholder="كلمة السر" required />
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <div className="flex gap-3">
        <button disabled={pending} className="rounded-xl bg-red-600 px-4 py-2 font-bold text-white">{pending ? "..." : "احذف حسابي"}</button>
        <button type="button" onClick={() => setOpen(false)} className="text-sm text-stone-600">إلغاء</button>
      </div>
    </form>
  );
}
