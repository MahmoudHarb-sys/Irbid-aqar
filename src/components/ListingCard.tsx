import Link from "next/link";
import type { Listing, Company } from "@prisma/client";
import { CATEGORIES, PURPOSES, RENT_PERIODS, formatJOD, parseImages } from "@/lib/constants";
import ListingImage from "./ListingImage";

export default function ListingCard({ l }: { l: Listing & { company: Company | null } }) {
  const img = parseImages(l.images)[0];
  return (
    <Link href={`/listings/${l.id}`} className="card group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden">
        <ListingImage src={img} category={l.category} className="transition duration-300 group-hover:scale-105" />
        <span className={`absolute top-3 right-3 rounded-full px-3 py-1 text-xs font-bold text-white ${l.purpose === "SALE" ? "bg-brand-600" : "bg-gold-500"}`}>
          {PURPOSES[l.purpose]}
        </span>
        {l.featured && <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-gold-500">★ مميّز</span>}
      </div>
      <div className="space-y-2 p-4">
        <div className="text-lg font-extrabold text-brand-700">
          {formatJOD(l.price)}
          {l.rentPeriod && <span className="text-sm font-medium text-stone-500"> / {RENT_PERIODS[l.rentPeriod]}</span>}
        </div>
        <h3 className="line-clamp-1 font-bold">{l.title}</h3>
        <p className="text-sm text-stone-500">📍 {l.city} - {l.neighborhood}</p>
        <div className="flex flex-wrap gap-3 text-xs text-stone-600">
          <span>{CATEGORIES[l.category]}</span>
          {l.rooms != null && <span>🛏 {l.rooms} غرف</span>}
          {l.baths != null && <span>🛁 {l.baths} حمام</span>}
          {l.area != null && <span>📐 {l.area} م²</span>}
          {l.landZoning && <span>🏷 {l.landZoning}</span>}
          {l.parcelVerified && <span className="font-bold text-brand-600">✔ قطعة متحقق منها</span>}
        </div>
        {l.company && (
          <p className="border-t border-stone-100 pt-2 text-xs text-stone-500">
            {l.company.name} {l.company.verified && <span className="text-brand-600">✔ موثّق</span>}
          </p>
        )}
      </div>
    </Link>
  );
}
