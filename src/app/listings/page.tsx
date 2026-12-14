import Link from "next/link";
import { db } from "@/lib/db";
import ListingCard from "@/components/ListingCard";
import Filters from "@/components/Filters";
import NotifyForm from "@/components/NotifyForm";
import { listingOrder, listingWhere, type SearchParams } from "@/lib/queries";

export const dynamic = "force-dynamic";
const PAGE = 24;

export default async function Listings({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const p = await searchParams;
  const page = Math.max(1, Number(p.page) || 1);
  const where = listingWhere(p);
  const [items, total] = await Promise.all([
    db.listing.findMany({ where, orderBy: listingOrder(p.sort), skip: (page - 1) * PAGE, take: PAGE, include: { company: true } }),
    db.listing.count({ where }),
  ]);
  const qs = (extra: Record<string, string>) => "?" + new URLSearchParams({ ...(p as Record<string, string>), ...extra }).toString();

  return (
    <div className="space-y-6 pt-6">
      <Filters params={p} />
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold">{total} عقار</h1>
        <div className="flex gap-2 text-sm">
          <Link href={qs({ sort: "new" })} className={!p.sort || p.sort === "new" ? "font-bold text-brand-600" : ""}>الأحدث</Link>
          <Link href={qs({ sort: "price_asc" })} className={p.sort === "price_asc" ? "font-bold text-brand-600" : ""}>الأرخص</Link>
          <Link href={qs({ sort: "price_desc" })} className={p.sort === "price_desc" ? "font-bold text-brand-600" : ""}>الأغلى</Link>
        </div>
      </div>
      {items.length === 0 ? (
        <div className="space-y-3">
          <p className="text-center text-sm text-stone-500">ما لقينا عقارات بهاي المواصفات هلأ. جرّب تشيل فلتر، أو <Link href="/listings" className="font-bold text-brand-600">شوف كل العقارات</Link>.</p>
          <NotifyForm params={p} title="ما لقيت اللي بدك إياه؟" />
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
