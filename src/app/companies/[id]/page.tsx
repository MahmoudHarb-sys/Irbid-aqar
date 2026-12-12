import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import ListingCard from "@/components/ListingCard";
import { toIntlPhone } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function CompanyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await db.company.findUnique({
    where: { id },
    include: { listings: { where: { status: "APPROVED" }, orderBy: [{ featured: "desc" }, { createdAt: "desc" }], include: { company: true } } },
  });
  if (!c || !c.approved) notFound();
  return (
    <div className="space-y-6 pt-6">
      <div className="card flex flex-col gap-4 p-6 md:flex-row md:items-center">
        <div className="grid h-20 w-20 place-items-center rounded-2xl bg-brand-50 text-3xl font-extrabold text-brand-700">{c.name[0]}</div>
        <div className="flex-1">
          <h1 className="text-2xl font-extrabold">{c.name} {c.verified && <span className="text-base text-brand-600">✔ موثّق</span>}</h1>
          <p className="text-stone-600">{c.description}</p>
          <p className="text-sm text-stone-500">📍 {c.city} · {c.listings.length} عقار متاح</p>
        </div>
        <div className="flex gap-2">
          {c.whatsapp && <a href={`https://wa.me/${toIntlPhone(c.whatsapp)}`} target="_blank" rel="noopener" className="btn bg-[#25D366] text-white">واتساب</a>}
          <a href={`tel:${c.phone}`} className="btn-outline">📞 اتصال</a>
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{c.listings.map((l) => <ListingCard key={l.id} l={l} />)}</div>
    </div>
  );
}
