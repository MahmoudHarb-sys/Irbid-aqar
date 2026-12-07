"use client";
import { useState } from "react";
import { DLS_LINKS, googleMapsUrl } from "@/lib/constants";

type Parcel = {
  landDirectorate: string | null;
  landVillage: string | null;
  landBasin: string | null;
  landHay: string | null;
  landParcel: string | null;
  landZoning: string | null;
  lat: number | null;
  lng: number | null;
  parcelVerified: boolean;
};

export default function ParcelInfo({ p }: { p: Parcel }) {
  const [copied, setCopied] = useState(false);
  const rows: [string, string | null][] = [
    ["مديرية التسجيل", p.landDirectorate],
    ["القرية / الأراضي", p.landVillage],
    ["الحوض", p.landBasin],
    ["الحي", p.landHay],
    ["رقم القطعة", p.landParcel],
    ["التنظيم", p.landZoning],
  ];
  const filled = rows.filter(([, v]) => v);
  const hasNumbers = !!(p.landVillage && p.landBasin && p.landParcel);
  const summary = filled.map(([k, v]) => `${k}: ${v}`).join("\n");

  async function openOnDls() {
    if (summary) {
      try {
        await navigator.clipboard.writeText(summary);
        setCopied(true);
        setTimeout(() => setCopied(false), 4000);
      } catch {}
    }
    window.open(DLS_LINKS.map, "_blank", "noopener");
  }

  return (
    <div className="card space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold">معلومات القطعة</h2>
        {p.parcelVerified ? (
          <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-700">✔ دارنا تحققت من السند والموقع</span>
        ) : (
          <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-bold text-stone-600">معلومات من المعلن، تأكد منها بنفسك</span>
        )}
      </div>

      {filled.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {filled.map(([k, v]) => (
            <div key={k} className="rounded-xl bg-stone-50 p-3"><p className="text-xs text-stone-500">{k}</p><p className="font-bold">{v}</p></div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-stone-500">المعلن ما أضاف أرقام القطعة. اطلبها منه (القرية، الحوض، رقم القطعة) عشان تفحصها على خارطة دائرة الأراضي.</p>
      )}

      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" onClick={openOnDls} className="btn-primary">🗺️ افحص القطعة على خارطة دائرة الأراضي</button>
        {p.lat != null && p.lng != null && (
          <a href={googleMapsUrl(p.lat, p.lng)} target="_blank" rel="noopener" className="btn-outline">📍 موقع القطعة على جوجل ماب</a>
        )}
        <a href={DLS_LINKS.adminValue} target="_blank" rel="noopener" className="btn-outline">💰 القيمة الإدارية للأرض (دائرة الأراضي)</a>
      </div>
      {copied && <p className="rounded-xl bg-brand-50 p-2 text-xs text-brand-700">نسخنالك أرقام القطعة، الصقها أو اختارها بقائمة البحث عن قطعة بخارطة دائرة الأراضي.</p>}
      {hasNumbers && !copied && (
        <p className="text-xs leading-6 text-stone-500">بخارطة دائرة الأراضي اختار: المديرية، ثم القرية، ثم الحوض{p.landHay ? " والحي" : ""}، واكتب رقم القطعة، وبتطلعلك حدودها ومساحتها وتنظيمها على الخريطة.</p>
      )}

      <details className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
        <summary className="cursor-pointer font-bold">قبل ما تدفع أي عربون على أرض، تأكد من هدول</summary>
        <ul className="mt-2 list-disc space-y-1 pr-5 leading-7">
          <li>سند تسجيل حديث باسم البائع (بتطلبه إلكترونياً من خدمات دائرة الأراضي أو من المديرية).</li>
          <li>مخطط موقع تنظيمي حديث من البلدية يبين التنظيم والارتدادات والشوارع.</li>
          <li>إنه القطعة مفرزة وما عليها حجز أو رهن أو شيوع مع شركاء.</li>
          <li>البيع بيتم بدائرة الأراضي رسمياً، مش بوكالة أو ورقة خارجية.</li>
        </ul>
      </details>
    </div>
  );
}
