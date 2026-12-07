import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import ListingCard from "@/components/ListingCard";
import { listingOrder, listingWhere, type SearchParams } from "@/lib/queries";
import { CITIES, DLS_LINKS, LAND_ZONINGS } from "@/lib/constants";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "أراضي للبيع في إربد | دارنا", description: "قطع أراضي للبيع في إربد مع أرقام القطع وروابط فحصها على خارطة دائرة الأراضي والمساحة." };

const PAGE = 24;

export default async function Lands({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const p = await searchParams;
  const page = Math.max(1, Number(p.page) || 1);
  const where = listingWhere({ ...p, category: "LAND", city: p.city || "إربد" });
  const [items, total] = await Promise.all([
    db.listing.findMany({ where, orderBy: listingOrder(p.sort), skip: (page - 1) * PAGE, take: PAGE, include: { company: true } }),
    db.listing.count({ where }),
  ]);
  const qs = (extra: Record<string, string>) => "?" + new URLSearchParams({ ...(p as Record<string, string>), ...extra }).toString();

  return (
    <div className="space-y-6 pt-6">
      <section className="card grid gap-5 bg-brand-50 p-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <h1 className="text-2xl font-extrabold text-brand-900">أراضي للبيع في إربد</h1>
          <p className="mt-2 leading-7 text-stone-700">
            كل قطعة هون معها أرقامها (القرية، الحوض، رقم القطعة) لما يضيفها المعلن، وبكبسة زر بتفتحها على خارطة دائرة الأراضي والمساحة وبتشوف حدودها ومساحتها وتنظيمها بنفسك.
            القطع اللي عليها <b className="text-brand-700">✔</b> فريق دارنا شاف سندها وطابقه مع الخارطة.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <a href={DLS_LINKS.map} target="_blank" rel="noopener" className="btn-primary">🗺️ خارطة دائرة الأراضي (مجانية)</a>
          <a href={DLS_LINKS.adminValue} target="_blank" rel="noopener" className="btn-outline">💰 القيمة الإدارية للأراضي</a>
          <a href={DLS_LINKS.eservices} target="_blank" rel="noopener" className="btn-outline">📄 الخدمات الإلكترونية (سند، مخطط)</a>
        </div>
      </section>

      <form action="/lands" className="card grid grid-cols-2 gap-3 p-4 md:grid-cols-4 lg:grid-cols-7">
        <select name="neighborhood" defaultValue={p.neighborhood || ""} className="input">
          <option value="">كل المناطق</option>
          {CITIES["إربد"].map((n) => <option key={n}>{n}</option>)}
        </select>
        <select name="zoning" defaultValue={p.zoning || ""} className="input">
          <option value="">كل التنظيمات</option>
          {LAND_ZONINGS.map((z) => <option key={z}>{z}</option>)}
        </select>
        <input name="minArea" type="number" placeholder="المساحة من (م²)" defaultValue={p.minArea} className="input" />
        <input name="minPrice" type="number" placeholder="السعر من" defaultValue={p.minPrice} className="input" />
        <input name="maxPrice" type="number" placeholder="السعر لـ" defaultValue={p.maxPrice} className="input" />
        <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="verified" value="1" defaultChecked={p.verified === "1"} className="h-5 w-5 accent-brand-600" /> متحقق منها فقط</label>
        <button className="btn-primary">🔍 ابحث</button>
      </form>

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold">{total} قطعة</h2>
        <div className="flex gap-2 text-sm">
          <Link href={qs({ sort: "new" })} className={!p.sort || p.sort === "new" ? "font-bold text-brand-600" : ""}>الأحدث</Link>
          <Link href={qs({ sort: "price_asc" })} className={p.sort === "price_asc" ? "font-bold text-brand-600" : ""}>الأرخص</Link>
          <Link href={qs({ sort: "price_desc" })} className={p.sort === "price_desc" ? "font-bold text-brand-600" : ""}>الأغلى</Link>
        </div>
      </div>
      {items.length === 0 ? (
        <div className="card space-y-3 p-10 text-center text-stone-500">
          <p>ما في قطع أراضي بهاي المواصفات لهلأ.</p>
          <Link href="/dashboard/new" className="btn-primary">عندك أرض؟ أضفها مجاناً</Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map((l) => <ListingCard key={l.id} l={l} />)}</div>
      )}
      {total > PAGE && (
        <div className="flex justify-center gap-3">
          {page > 1 && <Link href={qs({ page: String(page - 1) })} className="btn-outline">السابق</Link>}
          {page * PAGE < total && <Link href={qs({ page: String(page + 1) })} className="btn-outline">التالي</Link>}
        </div>
      )}
    </div>
  );
}
