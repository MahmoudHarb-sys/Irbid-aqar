"use client";
import { toIntlPhone } from "@/lib/constants";

export default function ContactButtons({ listingId, phone, whatsapp, title }: { listingId: string; phone: string; whatsapp: string; title: string }) {
  const log = (channel: "WHATSAPP" | "CALL") =>
    navigator.sendBeacon?.("/api/lead", new Blob([JSON.stringify({ listingId, channel })], { type: "application/json" }));
  const msg = encodeURIComponent(`مرحبا، شفت إعلانك على دارنا: "${title}"\n${typeof window !== "undefined" ? window.location.href : ""}\nهل لسا متوفر؟`);
  return (
    <div className="grid grid-cols-2 gap-3">
      <a href={`https://wa.me/${toIntlPhone(whatsapp)}?text=${msg}`} target="_blank" rel="noopener" onClick={() => log("WHATSAPP")} className="btn bg-[#25D366] text-white hover:opacity-90">
        واتساب
      </a>
      <a href={`tel:${phone}`} onClick={() => log("CALL")} className="btn-outline">📞 اتصال</a>
    </div>
  );
}
