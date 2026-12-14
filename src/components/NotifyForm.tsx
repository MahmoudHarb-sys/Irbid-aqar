"use client";
import { useActionState } from "react";
import { saveSearchRequestAction, type RequestState } from "@/app/actions/requests";
import { CATEGORIES, PURPOSES, priceRangeLabel } from "@/lib/constants";

type P = Record<string, string | undefined>;

/** لما ما يلاقي الباحث طلبه: بيترك رقمه وبنبلّغه أول ما ينزل عقار مناسب */
export default function NotifyForm({ params = {}, title }: { params?: P; title: string }) {
  const [state, action, pending] = useActionState<RequestState, FormData>(saveSearchRequestAction, {});
  const priceLabel = priceRangeLabel(params.purpose, params.minPrice, params.maxPrice);
  const summary = [
    params.purpose && PURPOSES[params.purpose],
    params.category && CATEGORIES[params.category],
    params.neighborhood,
    params.rooms && `${params.rooms} غرف`,
    priceLabel,
  ].filter(Boolean).join(" · ");

  if (state.ok)
    return (
      <div className="card bg-brand-50 p-8 text-center">
        <p className="text-2xl">✅</p>
        <p className="mt-2 font-bold text-brand-900">وصلنا طلبك! أول ما ينزل عقار بيناسبك بنحكيلك على واتساب.</p>
      </div>
    );

  return (
    <form action={action} className="card space-y-4 p-6">
      <div className="text-center">
        <p className="text-lg font-extrabold">{title}</p>
        <p className="mt-1 text-sm text-stone-600">خلّي رقمك، وأول ما ينزل عقار بيناسبك بنبعتلك على واتساب. ببلاش.</p>
        {summary && <p className="mt-2 inline-block rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-700">طلبك: {summary}</p>}
      </div>
      {["purpose", "category", "neighborhood", "rooms"].map((k) => params[k] && <input key={k} type="hidden" name={k} value={params[k]} />)}
      {priceLabel && <input type="hidden" name="priceLabel" value={priceLabel} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="n-phone" className="label">رقم الموبايل (واتساب)</label>
          <input id="n-phone" name="phone" type="tel" inputMode="numeric" required placeholder="07XXXXXXXX" className="input" dir="ltr" />
        </div>
        <div>
          <label htmlFor="n-name" className="label">الاسم (اختياري)</label>
          <input id="n-name" name="name" className="input" />
        </div>
      </div>
      <div>
        <label htmlFor="n-note" className="label">شو بدك بالزبط؟ (اختياري)</label>
        <input id="n-note" name="note" placeholder="مثلاً: شقة مفروشة لطالبة قرب اليرموك" className="input" />
      </div>
      {state.error && <p className="text-sm font-bold text-red-600">{state.error}</p>}
      <button disabled={pending} className="btn-primary w-full">{pending ? "لحظة..." : "🔔 بلّغني أول ما ينزل"}</button>
    </form>
  );
}
