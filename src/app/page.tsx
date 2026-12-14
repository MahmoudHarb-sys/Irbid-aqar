import Link from "next/link";
import { db } from "@/lib/db";
import ListingCard from "@/components/ListingCard";
import Filters from "@/components/Filters";
import NotifyForm from "@/components/NotifyForm";
import { CATEGORIES } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [featured, latestRent, companies, counts] = await Promise.all([
    db.listing.findMany({ where: { status: "APPROVED" }, orderBy: [{ featured: "desc" }, { createdAt: "desc" }], take: 6, include: { company: true } }),
    db.listing.findMany({ where: { status: "APPROVED", purpose: "RENT" }, orderBy: { createdAt: "desc" }, take: 3, include: { company: true } }),
    db.company.findMany({ where: { approved: true }, take: 8, orderBy: [{ verified: "desc" }, { createdAt: "asc" }], include: { _count: { select: { listings: { where: { status: "APPROVED" } } } } } }),
    db.listing.count({ where: { status: "APPROVED" } }),
  ]);

  return (
    <div className="space-y-12">
      <section className="-mx-4 bg-gradient-to-b from-brand-700 to-brand-600 px-4 pt-12 pb-20 text-white">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-3xl font-extrabold leading-tight md:text-5xl">لاقي شقتك بإربد</h1>
          <p className="mt-4 text-brand-100 md:text-lg">شقق وبيوت للإيجار والبيع، بصور حقيقية وتواصل مباشر مع الإسكان أو المالك على واتساب، بدون وسيط وبدون عمولة.</p>
          <div className="mx-auto mt-6 grid max-w-md grid-cols-2 gap-3">
            <Link href="/listings?purpose=RENT" className="rounded-2xl bg-white px-4 py-4 text-lg font-extrabold text-brand-700 shadow hover:bg-brand-50">🔑 بدي أستأجر</Link>
            <Link href="/listings?purpose=SALE" className="rounded-2xl bg-white px-4 py-4 text-lg font-extrabold text-brand-700 shadow hover:bg-brand-50">🏠 بدي أشتري</Link>
          </div>
          {counts > 0 && (
            <div className="mt-5 flex justify-center gap-3 text-sm">
              <span className="rounded-full bg-white/15 px-4 py-1.5">{counts} عقار متاح</span>
              {companies.length > 0 && <span className="rounded-full bg-white/15 px-4 py-1.5">{companies.length} إسكان وشركة</span>}
            </div>
          )}
        </div>
      </section>

      <div className="-mt-16 relative mx-auto max-w-3xl"><Filters params={{}} /></div>

      <section className="grid grid-cols-3 gap-3 md:grid-cols-7">
        {Object.entries(CATEGORIES).map(([k, v]) => (
          <Link key={k} href={`/listings?category=${k}`} className="card p-3 text-center text-sm font-bold hover:border-brand-500">{v}</Link>
        ))}
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-2xl font-extrabold">أحدث العقارات</h2>
          <Link href="/listings" className="text-sm font-bold text-brand-600">شوف الكل ←</Link>
        </div>
        {featured.length === 0 ? (
          <NotifyForm title="عم نضيف عقارات إربد هالأيام 🏗️" />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{featured.map((l) => <ListingCard key={l.id} l={l} />)}</div>
        )}
      </section>

      {latestRent.length > 0 && (
        <section>
          <div className="mb-4 flex items-end justify-between">
            <h2 className="text-2xl font-extrabold">للإيجار (طلاب وعائلات)</h2>
            <Link href="/listings?purpose=RENT" className="text-sm font-bold text-brand-600">شوف الكل ←</Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{latestRent.map((l) => <ListingCard key={l.id} l={l} />)}</div>
        </section>
      )}

      {companies.length > 0 && (
        <section>
          <h2 className="mb-4 text-2xl font-extrabold">الإسكانات والشركات</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {companies.map((c) => (
              <Link key={c.id} href={`/companies/${c.id}`} className="card p-4 text-center hover:border-brand-500">
                <div className="mx-auto mb-2 grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-xl font-extrabold text-brand-700">{c.name[0]}</div>
                <p className="font-bold">{c.name}</p>
                <p className="text-xs text-stone-500">{c._count.listings} عقار {c.verified && "· ✔ موثّق"}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="card grid items-center gap-6 bg-brand-50 p-8 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-extrabold text-brand-900">عندك إسكان أو شركة عقارات؟</h2>
          <p className="mt-2 text-stone-700">سجّل مجاناً واعرض كل شققك ومشاريعك قدام آلاف الباحثين بإربد. فريقنا بينزل يصوّرلك العقارات تصوير احترافي.</p>
        </div>
        <div className="flex gap-3 md:justify-end">
          <Link href="/register?type=COMPANY" className="btn-primary">سجّل شركتك مجاناً</Link>
          <Link href="/register" className="btn-outline">أنا مالك عقار</Link>
        </div>
      </section>
    </div>
  );
}
