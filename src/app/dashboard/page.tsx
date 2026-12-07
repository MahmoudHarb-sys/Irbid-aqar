import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { STATUSES, PURPOSES, formatJOD, parseImages } from "@/lib/constants";
import { deleteListingAction, markSoldAction } from "@/app/actions/listings";
import ListingImage from "@/components/ListingImage";
import CompanyForm from "@/components/CompanyForm";
import DeleteAccountForm from "@/components/DeleteAccountForm";

export const dynamic = "force-dynamic";

const badge: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-800", APPROVED: "bg-brand-100 text-brand-700", REJECTED: "bg-red-100 text-red-700", SOLD: "bg-stone-200 text-stone-600",
};

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ welcome?: string; saved?: string }> }) {
  const user = await getUser();
  if (!user) redirect("/login");
  const sp = await searchParams;
  const listings = await db.listing.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, include: { _count: { select: { leads: true } } } });
  const views = listings.reduce((s, l) => s + l.views, 0);
  const leads = listings.reduce((s, l) => s + l._count.leads, 0);

  return (
    <div className="space-y-6 pt-6">
      {sp.welcome && <p className="rounded-xl bg-brand-50 p-4 text-brand-800">أهلاً فيك {user.name}! حسابك جاهز. {user.company && !user.company.approved && "صفحة شركتك رح تظهر للناس بعد ما نراجعها. "}ابدأ بإضافة أول عقار.</p>}
      {sp.saved && <p className="rounded-xl bg-brand-50 p-4 text-brand-800">تم حفظ الإعلان ✔ رح يظهر للناس بعد المراجعة.</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">لوحة التحكم {user.company && <span className="text-base text-stone-500">· {user.company.name}</span>}</h1>
        <Link href="/dashboard/new" className="btn-primary">+ أضف عقار</Link>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[["عقاراتي", listings.length], ["مشاهدات", views], ["تواصل زباين", leads]].map(([k, v]) => (
          <div key={k} className="card p-4 text-center"><p className="text-3xl font-extrabold text-brand-700">{v}</p><p className="text-sm text-stone-500">{k}</p></div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {listings.length === 0 && <p className="card p-8 text-center text-stone-500">لسا ما أضفت عقارات.</p>}
          {listings.map((l) => (
            <div key={l.id} className="card flex gap-4 p-3">
              <div className="h-24 w-32 shrink-0 overflow-hidden rounded-xl"><ListingImage src={parseImages(l.images)[0]} category={l.category} /></div>
              <div className="flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${badge[l.status]}`}>{STATUSES[l.status]}</span>
                  <span className="text-xs text-stone-500">{PURPOSES[l.purpose]}</span>
                </div>
                <Link href={`/listings/${l.id}`} className="line-clamp-1 font-bold hover:text-brand-600">{l.title}</Link>
                <p className="text-sm text-stone-600">{formatJOD(l.price)} · 👁 {l.views} · 💬 {l._count.leads}</p>
                <div className="flex gap-3 text-sm">
                  <Link href={`/dashboard/edit/${l.id}`} className="text-brand-600">تعديل</Link>
                  {l.status === "APPROVED" && <form action={markSoldAction}><input type="hidden" name="id" value={l.id} /><button className="text-stone-600">تم البيع/التأجير</button></form>}
                  <form action={deleteListingAction}><input type="hidden" name="id" value={l.id} /><button className="text-red-600">حذف</button></form>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="space-y-4">
          {user.company && <CompanyForm company={user.company} />}
          <div className="card space-y-2 bg-gold-500/10 p-5">
            <h2 className="font-extrabold">📸 تصوير احترافي مجاني</h2>
            <p className="text-sm text-stone-700">بدك نبعتلك مصوّر يصوّر عقاراتك؟ احكينا على واتساب ومنرتّب معك موعد.</p>
          </div>
          <DeleteAccountForm />
        </div>
      </div>
    </div>
  );
}
