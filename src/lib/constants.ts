export const APP_NAME = "دارنا";
export const APP_SHORT_NAME = "دارنا"; // تحت أيقونة التطبيق على الموبايل (المساحة صغيرة)
export const APP_TAGLINE = "كل إسكانات وعقارات إربد بمكان واحد";

export const CITIES: Record<string, string[]> = {
  "إربد": [
    "الحي الشرقي", "الحي الجنوبي", "الحي الشمالي", "الحصن", "إيدون", "بيت راس",
    "الحكمة", "حي الروضة", "حي الأبرار", "حي النزهة", "حي التركمان", "دوار القبة",
    "شارع الجامعة", "شارع الهاشمي", "حي البارحة", "حي الصريح", "حكما", "سال",
    "المدينة الصناعية", "قرب جامعة اليرموك", "قرب جامعة العلوم والتكنولوجيا", "أخرى",
  ],
  "عمّان": ["عبدون", "دابوق", "خلدا", "تلاع العلي", "الجبيهة", "طبربور", "مرج الحمام", "شفا بدران", "أخرى"],
  "الزرقاء": ["الزرقاء الجديدة", "الرصيفة", "الهاشمية", "أخرى"],
  "العقبة": ["المنطقة السكنية التاسعة", "الشلالة", "أيلة", "أخرى"],
};
export const ACTIVE_CITIES = ["إربد"]; // المدن المفعّلة حالياً، نضيف باقي المدن مع التوسع

export const PURPOSES: Record<string, string> = { SALE: "للبيع", RENT: "للإيجار" };
export const CATEGORIES: Record<string, string> = {
  APARTMENT: "شقة",
  STUDIO: "استوديو",
  HOUSE: "بيت مستقل",
  VILLA: "فيلا",
  LAND: "أرض",
  SHOP: "محل تجاري",
  OFFICE: "مكتب",
};
/** نطاقات أسعار جاهزة. الإيجار بالشهر، والإيجار السنوي بيتحوّل لشهري وقت البحث */
export type PriceRange = { key: string; label: string; min?: number; max?: number };
export const PRICE_RANGES: Record<string, PriceRange[]> = {
  RENT: [
    { key: "r1", label: "أقل من 150 د.أ بالشهر", max: 149 },
    { key: "r2", label: "150 - 250 د.أ بالشهر", min: 150, max: 250 },
    { key: "r3", label: "250 - 350 د.أ بالشهر", min: 250, max: 350 },
    { key: "r4", label: "350 - 500 د.أ بالشهر", min: 350, max: 500 },
    { key: "r5", label: "أكثر من 500 د.أ بالشهر", min: 501 },
  ],
  SALE: [
    { key: "s1", label: "أقل من 40 ألف", max: 39999 },
    { key: "s2", label: "40 - 60 ألف", min: 40000, max: 60000 },
    { key: "s3", label: "60 - 80 ألف", min: 60000, max: 80000 },
    { key: "s4", label: "80 - 120 ألف", min: 80000, max: 120000 },
    { key: "s5", label: "120 - 200 ألف", min: 120000, max: 200000 },
    { key: "s6", label: "أكثر من 200 ألف", min: 200001 },
  ],
};
export function priceRangeKey(purpose?: string, min?: string, max?: string) {
  if (!purpose || (!min && !max)) return "";
  const r = (PRICE_RANGES[purpose] || []).find((r) => String(r.min ?? "") === (min ?? "") && String(r.max ?? "") === (max ?? ""));
  return r?.key ?? "";
}
export function priceRangeLabel(purpose?: string, min?: string, max?: string) {
  const k = priceRangeKey(purpose, min, max);
  return (PRICE_RANGES[purpose || ""] || []).find((r) => r.key === k)?.label;
}

export const RENT_PERIODS: Record<string, string> = { MONTHLY: "شهرياً", YEARLY: "سنوياً" };
export const STATUSES: Record<string, string> = {
  PENDING: "بانتظار المراجعة",
  APPROVED: "منشور",
  REJECTED: "مرفوض",
  SOLD: "تم البيع/التأجير",
};
export const FLOORS = ["تسوية", "أرضي", "أول", "ثاني", "ثالث", "رابع", "خامس فما فوق", "روف", "طابقية"];

export function formatJOD(n: number) {
  return new Intl.NumberFormat("en-US").format(n) + " د.أ";
}

export function parseImages(s: string): string[] {
  try {
    const v = JSON.parse(s);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

/** 07XXXXXXXX -> 9627XXXXXXXX for wa.me */
export function toIntlPhone(p: string) {
  const d = p.replace(/\D/g, "");
  if (d.startsWith("962")) return d;
  if (d.startsWith("0")) return "962" + d.slice(1);
  return "962" + d;
}

export function normalizePhone(p: string) {
  const d = p.replace(/\D/g, "");
  if (d.startsWith("962")) return "0" + d.slice(3);
  return d;
}

/** بيانات التواصل للدعم: تظهر بصفحات الخصوصية والشروط والدعم (المتاجر بتطلب طريقة تواصل واضحة) */
export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "";
export const SUPPORT_WHATSAPP = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP ?? "";
