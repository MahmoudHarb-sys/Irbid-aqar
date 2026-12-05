"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";

export default function ImageUploader({ name, initial = [], max = 15 }: { name: string; initial?: string[]; max?: number }) {
  const [images, setImages] = useState<string[]>(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setErr("");
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append("files", f));
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const j = await res.json();
    if (!res.ok) setErr(j.error || "صار خطأ بالرفع");
    else setImages((prev) => [...prev, ...j.urls].slice(0, max));
    setBusy(false);
  }

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(images)} />
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {images.map((src, i) => (
          <div key={src} className="relative aspect-square overflow-hidden rounded-xl border">
            <img src={src} alt="" className="h-full w-full object-cover" />
            {i === 0 && <span className="absolute bottom-1 right-1 rounded bg-brand-600 px-1.5 text-[10px] text-white">الرئيسية</span>}
            <button type="button" onClick={() => setImages(images.filter((x) => x !== src))} className="absolute top-1 left-1 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-xs text-white">✕</button>
          </div>
        ))}
        {images.length < max && (
          <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed border-stone-300 text-center text-sm text-stone-500 hover:border-brand-500">
            <span>{busy ? "جاري الرفع..." : "+ أضف صور"}</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => upload(e.target.files)} />
          </label>
        )}
      </div>
      {err && <p className="mt-2 text-sm text-red-600">{err}</p>}
    </div>
  );
}
