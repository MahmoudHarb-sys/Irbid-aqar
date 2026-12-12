export const APP_NAME = "تطبيق دارنا";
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
