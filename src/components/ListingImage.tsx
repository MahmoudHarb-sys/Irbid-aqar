"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { CATEGORIES } from "@/lib/constants";

export default function ListingImage({ src, category, className = "" }: { src?: string; category: string; className?: string }) {
  const [broken, setBroken] = useState(false);
  if (src && !broken) return <img src={src} alt="" loading="lazy" onError={() => setBroken(true)} className={`h-full w-full object-cover ${className}`} />;
  return (
    <div className={`grid h-full w-full place-items-center bg-gradient-to-br from-brand-100 to-brand-50 text-brand-700 ${className}`}>
      <div className="text-center">
        <svg viewBox="0 0 24 24" className="mx-auto h-10 w-10" fill="currentColor"><path d="M12 3 2 11h3v9h6v-6h2v6h6v-9h3z" /></svg>
        <span className="text-sm font-bold">{CATEGORIES[category]}</span>
      </div>
    </div>
  );
}
