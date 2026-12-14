import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { CATEGORIES, PURPOSES, STATUSES, formatJOD, parseImages, toIntlPhone } from "@/lib/constants";
import { toggleRequestHandledAction } from "@/app/actions/requests";
import { setCompanyAction, setListingStatusAction, toggleFeaturedAction } from "@/app/actions/admin";
import ListingImage from "@/components/ListingImage";

export const dynamic = "force-dynamic";

export default async function Admin({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const user = await getUser();
  if (user?.role !== "ADMIN") notFound();
  const tab = (await searchParams).tab ?? "PENDING";
  const [listings, companies, stats, requests] = await Promise.all([
    db.listing.findMany({ where: tab === "ALL" ? {} : { status: tab }, orderBy: { createdAt: "desc" }, take: 100, include: { company: true, user: true } }),
    db.company.findMany({ orderBy: [{ approved: "asc" }, { createdAt: "desc" }], include: { user: true, _count: { select: { listings: true } } } }),
    Promise.all([db.user.count(), db.company.count(), db.listing.count({ where: { status: "APPROVED" } }), db.listing.count({ where: { status: "PENDING" } }), db.lead.count(), db.searchRequest.count({ where: { handled: false } })]),
    db.searchRequest.findMany({ orderBy: [{ handled: "asc" }, { createdAt: "desc" }], take: 100 }),
  ]);
  const statLabels = ["مستخدمين", "شركات", "إعلانات منشورة", "بانتظار المراجعة", "تواصل زباين", "طلبات باحثين جديدة"];

  return (
    <div className="space-y-8 pt-6">
      <h1 className="text-2xl font-extrabold">لوحة الإدارة</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
        {stats.map((v, i) => <div key={i} className="card p-4 text-center"><p className="text-2xl font-extrabold text-brand-700">{v}</p><p className="text-xs text-stone-500">{statLabels[i]}</p></div>)}
      </div>

      <section className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {["PENDING", "APPROVED", "REJECTED", "SOLD", "ALL"].map((t) => (
            <Link key={t} href={`/admin?tab=${t}`} className={`rounded-full px-4 py-1.5 text-sm font-bold ${tab === t ? "bg-brand-600 text-white" : "bg-white border"}`}>{t === "ALL" ? "الكل" : STATUSES[t]}</Link>
          ))}
        </div>
        {listings.length === 0 && <p className="card p-6 text-center text-stone-500">ما في إعلانات هون.</p>}
        {listings.map((l) => (
          <div key={l.id} className="card flex flex-col gap-3 p-3 md:flex-row">
            <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl md:w-36"><ListingImage src={parseImages(l.images)[0]} category={l.category} /></div>
            <div className="flex-1">
              <Link href={`/listings/${l.id}`} className="font-bold hover:text-brand-600">{l.title}</Link>
              <p className="text-sm text-stone-600">{formatJOD(l.price)} · {l.neighborhood} · {parseImages(l.images).length} صور</p>
              <p className="text-xs text-stone-500">{l.company?.name ?? "مالك"} · {l.user.name} · {l.user.phone}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {l.status !== "APPROVED" && <form action={setListingStatusAction}><input type="hidden" name="id" value={l.id} /><input type="hidden" name="status" value="APPROVED" /><button className="btn-primary">موافقة</button></form>}
              {l.status !== "REJECTED" && <form action={setListingStatusAction}><input type="hidden" name="id" value={l.id} /><input type="hidden" name="status" value="REJECTED" /><button className="btn-outline text-red-600">رفض</button></form>}
              <form action={toggleFeaturedAction}><input type="hidden" name="id" value={l.id} /><button className="btn-outline">{l.featured ? "إلغاء التمييز" : "★ تمييز"}</button></form>
              <Link href={`/dashboard/edit/${l.id}`} className="btn-outline">تعديل</Link>
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold">طلبات الباحثين (بلّغني)</h2>
        <p className="text-sm text-stone-500">ناس ما لقوا طلبهم وتركوا رقمهم. احكي معهم أول ما ينزل إشي بيناسبهم.</p>
        {requests.length === 0 && <p className="card p-6 text-center text-stone-500">ما في طلبات لسا.</p>}
        {requests.map((r) => (
          <div key={r.id} className={`card flex flex-wrap items-center gap-3 p-4 ${r.handled ? "opacity-60" : ""}`}>
            <div className="flex-1">
              <p className="font-bold">{r.name || "بدون اسم"} · <span dir="ltr">{r.phone}</span></p>
              <p className="text-sm text-stone-600">{[r.purpose && PURPOSES[r.purpose], r.category && CATEGORIES[r.category], r.neighborhood, r.rooms && `${r.rooms} غرف`, r.priceLabel].filter(Boolean).join(" · ") || "أي عقار"}</p>
              {r.note && <p className="text-sm text-stone-700">«{r.note}»</p>}
              <p className="text-xs text-stone-400">{r.createdAt.toLocaleDateString("ar-JO")}</p>
            </div>
            <a href={`https://wa.me/${toIntlPhone(r.phone)}`} target="_blank" rel="noopener noreferrer" className="btn-outline">واتساب</a>
            <form action={toggleRequestHandledAction}><input type="hidden" name="id" value={r.id} /><button className="btn-outline">{r.handled ? "رجّعه جديد" : "✔ تم التواصل"}</button></form>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold">الشركات والإسكانات</h2>
        {companies.map((c) => (
          <div key={c.id} className="card flex flex-wrap items-center gap-3 p-4">
            <div className="flex-1">
              <p className="font-bold">{c.name} {c.verified && <span className="text-brand-600">✔</span>}</p>
              <p className="text-xs text-stone-500">{c.user.name} · {c.phone} · {c._count.listings} إعلان</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${c.approved ? "bg-brand-100 text-brand-700" : "bg-amber-100 text-amber-800"}`}>{c.approved ? "مفعّلة" : "بانتظار التفعيل"}</span>
            <form action={setCompanyAction}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="field" value="approved" /><button className="btn-outline">{c.approved ? "إيقاف" : "تفعيل"}</button></form>
            <form action={setCompanyAction}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="field" value="verified" /><button className="btn-outline">{c.verified ? "إلغاء التوثيق" : "توثيق ✔"}</button></form>
          </div>
        ))}
      </section>
    </div>
  );
}
