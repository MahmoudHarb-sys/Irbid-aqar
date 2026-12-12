import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { STATUSES, formatJOD, parseImages } from "@/lib/constants";
import { deleteImportedCompanyAction, importCollectedCompaniesAction, setCompanyAction, setListingStatusAction, toggleFeaturedAction } from "@/app/actions/admin";
import collectedCompanies from "@/data/irbid-companies.json";
import ListingImage from "@/components/ListingImage";

export const dynamic = "force-dynamic";

export default async function Admin({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const user = await getUser();
  if (user?.role !== "ADMIN") notFound();
  const tab = (await searchParams).tab ?? "PENDING";
  const [listings, companies, stats] = await Promise.all([
    db.listing.findMany({ where: tab === "ALL" ? {} : { status: tab }, orderBy: { createdAt: "desc" }, take: 100, include: { company: true, user: true } }),
    db.company.findMany({ orderBy: [{ approved: "asc" }, { createdAt: "desc" }], include: { user: true, _count: { select: { listings: true } } } }),
    Promise.all([db.user.count(), db.company.count(), db.listing.count({ where: { status: "APPROVED" } }), db.listing.count({ where: { status: "PENDING" } }), db.lead.count()]),
  ]);
  const statLabels = ["مستخدمين", "شركات", "إعلانات منشورة", "بانتظار المراجعة", "تواصل زباين"];

  return (
    <div className="space-y-8 pt-6">
      <h1 className="text-2xl font-extrabold">لوحة الإدارة</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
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
        <h2 className="text-xl font-extrabold">الشركات والإسكانات</h2>
        <div className="card flex flex-wrap items-center gap-3 p-4">
          <p className="flex-1 text-sm text-stone-600">شركات إسكان إربد يلي جمعناها ({collectedCompanies.length} شركة من جوجل مابس). بتنضاف مخفية «بانتظار التفعيل»، اتصل بالشركة وتأكد من رقمها قبل ما تفعّلها. الشركات الموجودة ما بتتكرر.</p>
          <form action={importCollectedCompaniesAction}><button className="btn-primary">استيراد الشركات المجمعة</button></form>
        </div>
        {companies.map((c) => (
          <div key={c.id} className="card flex flex-wrap items-center gap-3 p-4">
            <div className="flex-1">
              <p className="font-bold">{c.name} {c.verified && <span className="text-brand-600">✔</span>}</p>
              <p className="text-xs text-stone-500">{c.user.phone.startsWith("import:") ? "مستوردة (رقم غير متحقق)" : c.user.name} · {c.phone} · {c._count.listings} إعلان</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${c.approved ? "bg-brand-100 text-brand-700" : "bg-amber-100 text-amber-800"}`}>{c.approved ? "مفعّلة" : "بانتظار التفعيل"}</span>
            <form action={setCompanyAction}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="field" value="approved" /><button className="btn-outline">{c.approved ? "إيقاف" : "تفعيل"}</button></form>
            <form action={setCompanyAction}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="field" value="verified" /><button className="btn-outline">{c.verified ? "إلغاء التوثيق" : "توثيق ✔"}</button></form>
            {c.user.phone.startsWith("import:") && c._count.listings === 0 && <form action={deleteImportedCompanyAction}><input type="hidden" name="id" value={c.id} /><button className="btn-outline text-red-600">حذف</button></form>}
          </div>
        ))}
      </section>
    </div>
  );
}
