"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import ListingImage from "./ListingImage";

export default function Gallery({ images, category }: { images: string[]; category: string }) {
  const [i, setI] = useState(0);
  if (images.length === 0) return <div className="aspect-[16/10] overflow-hidden rounded-2xl"><ListingImage category={category} /></div>;
  return (
    <div className="space-y-2">
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-stone-200">
        <ListingImage key={images[i]} src={images[i]} category={category} />
        {images.length > 1 && (
          <>
            <button onClick={() => setI((i - 1 + images.length) % images.length)} className="absolute top-1/2 right-3 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-xl shadow">›</button>
            <button onClick={() => setI((i + 1) % images.length)} className="absolute top-1/2 left-3 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-xl shadow">‹</button>
            <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white">{i + 1} / {images.length}</span>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {images.map((src, k) => (
            <button key={src} onClick={() => setI(k)} className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 ${k === i ? "border-brand-600" : "border-transparent"}`}>
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
