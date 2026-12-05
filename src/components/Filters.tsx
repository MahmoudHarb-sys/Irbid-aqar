"use client";
import { useState } from "react";
import { CATEGORIES, CITIES, ACTIVE_CITIES, PURPOSES } from "@/lib/constants";

type P = Record<string, string | undefined>;

export default function Filters({ params }: { params: P }) {
  const [city, setCity] = useState(params.city || "إربد");
  return (
    <form action="/listings" className="card grid grid-cols-2 gap-3 p-4 md:grid-cols-4 lg:grid-cols-8">
      <select name="purpose" defaultValue={params.purpose || ""} className="input">
        <option value="">بيع وإيجار</option>
        {Object.entries(PURPOSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
      <select name="category" defaultValue={params.category || ""} className="input">
        <option value="">كل الأنواع</option>
        {Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
      <select name="city" value={city} onChange={(e) => setCity(e.target.value)} className="input">
        {ACTIVE_CITIES.map((c) => <option key={c}>{c}</option>)}
      </select>
      <select name="neighborhood" defaultValue={params.neighborhood || ""} className="input">
        <option value="">كل المناطق</option>
        {(CITIES[city] || []).map((n) => <option key={n}>{n}</option>)}
      </select>
      <input name="minPrice" type="number" placeholder="السعر من" defaultValue={params.minPrice} className="input" />
      <input name="maxPrice" type="number" placeholder="السعر لـ" defaultValue={params.maxPrice} className="input" />
      <select name="rooms" defaultValue={params.rooms || ""} className="input">
        <option value="">عدد الغرف</option>
        {[1, 2, 3, 4, 5].map((r) => <option key={r} value={r}>{r}{r === 5 ? "+" : ""}</option>)}
      </select>
      <button className="btn-primary">🔍 ابحث</button>
    </form>
  );
}
