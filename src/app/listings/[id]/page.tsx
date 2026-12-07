import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import Gallery from "@/components/Gallery";
import ContactButtons from "@/components/ContactButtons";
import ListingCard from "@/components/ListingCard";
import ParcelInfo from "@/components/ParcelInfo";
import { CATEGORIES, PURPOSES, RENT_PERIODS, STATUSES, formatJOD, parseImages } from "@/lib/constants";

export const dynamic = "force-dynamic";

async function load(id: string) {
  return db.listing.findUnique({ where: { id }, include: { company: true, user: { select: { name: true, phone: true } } } });
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const l = await load((await params).id);
  if (!l) return {};
  return { title: `${l.title} | ${formatJOD(l.price)}`, description: l.description.slice(0, 160), openGraph: { images: parseImages(l.images).slice(0, 1) } };
}

export default async function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [l, user] = await Promise.all([load(id), getUser()]);
  if (!l) notFound();
  const canSee = l.status === "APPROVED" || l.status === "SOLD" || user?.id === l.userId || user?.role === "ADMIN";
  if (!canSee) notFound();
  if (l.status === "APPROVED") await db.listing.update({ where: { id }, data: { views: { increment: 1 } } });

  const similar = await db.listing.findMany({
    where: { status: "APPROVED", city: l.city, purpose: l.purpose, category: l.category, id: { not: l.id } },
    take: 3, orderBy: { createdAt: "desc" }, include: { company: true },
  });

  const phone = l.company?.phone ?? l.user.phone;
  const whatsapp = l.company?.whatsapp ?? l.user.phone;
  const facts: [string, string | number | null | undefined][] = [
    ["النوع", CATEGORIES[l.category]],
    ["المساحة", l.area ? `${l.area} م²` : null],
    ["غرف النوم", l.rooms],
    ["الحمامات", l.baths],
    ["الطابق", l.floor],
    ["مفروش", l.category === "LAND" ? null : l.furnished ? "نعم" : "لا"],
  ];

  return (
    <div className="grid gap-6 pt-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        {l.status !== "APPROVED" && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">حالة الإعلان: {STATUSES[l.status]}</p>}
        <Gallery images={parseImages(l.images)} category={l.category} />
        <div className="card space-y-4 p-5">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full bg-brand-50 px-3 py-1 font-bold text-brand-700">{PURPOSES[l.purpose]}</span>
            <span className="text-stone-500">📍 {l.city} - {l.neighborhood}</span>
            <span className="text-stone-400">· {l.views} مشاهدة</span>
          </div>
          <h1 className="text-2xl font-extrabold">{l.title}</h1>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {facts.filter(([, v]) => v != null && v !== "").map(([k, v]) => (
              <div key={k} className="rounded-xl bg-stone-50 p-3"><p className="text-xs text-stone-500">{k}</p><p className="font-bold">{v}</p></div>
            ))}
          </div>
          {l.description && <p className="whitespace-pre-line leading-8 text-stone-700">{l.description}</p>}
        </div>
        {l.category === "LAND" && <ParcelInfo p={l} />}
      </div>

      <aside className="space-y-4">
        <div className="card sticky top-24 space-y-4 p-5">
          <div className="text-3xl font-extrabold text-brand-700">
            {formatJOD(l.price)}
            {l.rentPeriod && <span className="text-base font-medium text-stone-500"> / {RENT_PERIODS[l.rentPeriod]}</span>}
          </div>
          {l.company ? (
            <Link href={`/companies/${l.company.id}`} className="flex items-center gap-3 rounded-xl bg-stone-50 p-3">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-100 font-extrabold text-brand-700">{l.company.name[0]}</span>
              <span>
                <span className="block font-bold">{l.company.name}</span>
                <span className="text-xs text-stone-500">{l.company.verified ? "✔ شركة موثّقة" : "شركة / إسكان"}</span>
              </span>
            </Link>
          ) : (
            <p className="rounded-xl bg-stone-50 p-3 text-sm">المعلن: <b>{l.user.name}</b> (مالك)</p>
          )}
          {l.status === "SOLD" ? <p className="text-center font-bold text-stone-500">هاد العقار تم بيعه/تأجيره</p> : <ContactButtons listingId={l.id} phone={phone} whatsapp={whatsapp} title={l.title} />}
          <p className="text-xs leading-6 text-stone-500">نصيحة: عاين العقار بنفسك وما تدفع أي عربون قبل ما تتأكد من الأوراق والملكية.</p>
        </div>
      </aside>

      {similar.length > 0 && (
        <section className="lg:col-span-3">
          <h2 className="mb-4 text-xl font-extrabold">عقارات مشابهة</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{similar.map((s) => <ListingCard key={s.id} l={s} />)}</div>
        </section>
      )}
    </div>
  );
}
