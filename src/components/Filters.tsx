"use client";
import { useState } from "react";
import { CATEGORIES, CITIES, ACTIVE_CITIES, PRICE_RANGES, priceRangeKey } from "@/lib/constants";

type P = Record<string, string | undefined>;

const PURPOSE_TABS = [
  { k: "RENT", label: "بدي أستأجر" },
  { k: "SALE", label: "بدي أشتري" },
  { k: "", label: "الكل" },
];

/** بحث بخطوتين: (1) شراء ولا إيجار؟ (2) وين؟ والباقي تحت "فلاتر أكثر" */
export default function Filters({ params }: { params: P }) {
  const [purpose, setPurpose] = useState(params.purpose || "");
  const [city, setCity] = useState(params.city || ACTIVE_CITIES[0]);
  const [price, setPrice] = useState(priceRangeKey(params.purpose, params.minPrice, params.maxPrice));
  const hasExtra = Boolean(params.category || params.rooms || params.minPrice || params.maxPrice);
  const [more, setMore] = useState(hasExtra);
  const ranges = purpose ? PRICE_RANGES[purpose] : [];
  const range = ranges.find((r) => r.key === price);

  return (
    <form action="/listings" className="card space-y-4 p-4">
      <div>
        <p className="mb-2 text-sm font-bold text-stone-700">١. شو بتدوّر عليه؟</p>
        <div className="grid grid-cols-3 gap-2" role="radiogroup">
          {PURPOSE_TABS.map((t) => (
            <button
              key={t.k}
              type="button"
              role="radio"
              aria-checked={purpose === t.k}
              onClick={() => { setPurpose(t.k); setPrice(""); }}
              className={`rounded-xl border px-2 py-3 text-sm font-bold transition ${purpose === t.k ? "border-brand-600 bg-brand-600 text-white" : "border-stone-300 bg-white text-stone-800 hover:border-brand-500"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {purpose && <input type="hidden" name="purpose" value={purpose} />}
      </div>

      <div>
        <label htmlFor="f-neighborhood" className="mb-2 block text-sm font-bold text-stone-700">٢. وين؟</label>
        <div className="flex gap-2">
          {ACTIVE_CITIES.length > 1 ? (
            <select name="city" value={city} onChange={(e) => setCity(e.target.value)} className="input max-w-36" aria-label="المدينة">
              {ACTIVE_CITIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          ) : (
            <input type="hidden" name="city" value={city} />
          )}
          <select id="f-neighborhood" name="neighborhood" defaultValue={params.neighborhood || ""} className="input">
            <option value="">كل مناطق {city}</option>
            {(CITIES[city] || []).map((n) => <option key={n}>{n}</option>)}
          </select>
        </div>
      </div>

      <button type="button" onClick={() => setMore(!more)} className="text-sm font-bold text-brand-600" aria-expanded={more}>
        {more ? "− إخفاء الفلاتر" : "+ فلاتر أكثر (النوع، السعر، الغرف)"}
      </button>

      {more && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="f-category" className="label">نوع العقار</label>
            <select id="f-category" name="category" defaultValue={params.category || ""} className="input">
              <option value="">كل الأنواع</option>
              {Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="f-price" className="label">{purpose === "RENT" ? "الإيجار الشهري" : purpose === "SALE" ? "سعر الشراء" : "السعر"}</label>
            {purpose ? (
              <select id="f-price" value={price} onChange={(e) => setPrice(e.target.value)} className="input">
                <option value="">أي سعر</option>
                {ranges.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}
              </select>
            ) : (
              <p className="rounded-xl border border-dashed border-stone-300 px-3 py-2.5 text-xs text-stone-500">اختار «أستأجر» أو «أشتري» فوق عشان تحدد السعر</p>
            )}
            {range?.min != null && <input type="hidden" name="minPrice" value={range.min} />}
            {range?.max != null && <input type="hidden" name="maxPrice" value={range.max} />}
          </div>
          <div>
            <label htmlFor="f-rooms" className="label">عدد غرف النوم</label>
            <select id="f-rooms" name="rooms" defaultValue={params.rooms || ""} className="input">
              <option value="">أي عدد</option>
              {[1, 2, 3, 4, 5].map((r) => <option key={r} value={r}>{r === 5 ? "5 أو أكثر" : r}</option>)}
            </select>
          </div>
        </div>
      )}

      <button className="btn-primary w-full py-3.5 text-base">🔍 ورجيني العقارات</button>
    </form>
  );
}
