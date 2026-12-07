export const APP_NAME = "دارنا";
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
export const LAND_ZONINGS = [
  "سكن أ", "سكن ب", "سكن ج", "سكن د", "سكن أخضر", "سكن ريفي", "تجاري", "صناعي", "زراعي", "خارج التنظيم", "غير معروف",
];

/** روابط خدمات دائرة الأراضي والمساحة العامة (ما في API رسمي، فبنحوّل المستخدم للخدمة نفسها) */
export const DLS_LINKS = {
  map: "https://maps.dls.gov.jo/dlsweb/index.html", // مخطط الأراضي المجاني (بحث بالمديرية/القرية/الحوض/القطعة)
  adminValue: "https://tracking.dls.gov.jo:8443/ords/f?p=104:2", // القيمة الإدارية للأراضي
  eservices: "https://portal.dls.gov.jo/login", // الخدمات الإلكترونية (سند ملكية، مخطط موقع...) تحتاج حساب
  site: "https://dls.gov.jo",
  android: "https://play.google.com/store/apps/details?id=jo.gov.dls",
  ios: "https://apps.apple.com/jo/app/id1116643601",
};

export function googleMapsUrl(lat: number, lng: number) {
  return `https://www.google.com/maps/place/${lat},${lng}`;
}

/** يقبل "32.55, 35.85" أو رابط جوجل ماب ويرجع الإحداثيات */
export function parseLatLng(s: string | null | undefined): { lat: number; lng: number } | null {
  if (!s) return null;
  const m = s.match(/(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/);
  if (!m) return null;
  const lat = Number(m[1]), lng = Number(m[2]);
  // حدود الأردن تقريباً
  if (lat < 29 || lat > 33.5 || lng < 34.8 || lng > 39.5) return null;
  return { lat, lng };
}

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
