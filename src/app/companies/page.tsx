import Link from "next/link";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Companies() {
  const companies = await db.company.findMany({
    where: { approved: true },
    orderBy: [{ verified: "desc" }, { createdAt: "asc" }],
    include: { _count: { select: { listings: { where: { status: "APPROVED" } } } } },
  });
  return (
    <div className="space-y-6 pt-6">
      <h1 className="text-2xl font-extrabold">الإسكانات وشركات العقار</h1>
      {companies.length === 0 && <p className="card p-8 text-center text-stone-500">لسا ما في شركات مسجّلة.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {companies.map((c) => (
          <Link key={c.id} href={`/companies/${c.id}`} className="card flex gap-4 p-5 hover:border-brand-500">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-brand-50 text-2xl font-extrabold text-brand-700">{c.name[0]}</div>
            <div>
              <p className="font-bold">{c.name} {c.verified && <span className="text-sm text-brand-600">✔</span>}</p>
              <p className="line-clamp-2 text-sm text-stone-500">{c.description || c.city}</p>
              <p className="mt-1 text-xs font-bold text-brand-600">{c._count.listings} عقار متاح</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
