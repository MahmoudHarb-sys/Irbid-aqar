"use client";
import { useActionState, useState } from "react";
import type { Listing } from "@prisma/client";
import { saveListingAction } from "@/app/actions/listings";
import { ACTIVE_CITIES, CATEGORIES, CITIES, DLS_LINKS, FLOORS, LAND_ZONINGS, PURPOSES, RENT_PERIODS, parseImages } from "@/lib/constants";
import ImageUploader from "./ImageUploader";

export default function ListingForm({ listing }: { listing?: Listing }) {
  const [state, action, pending] = useActionState(saveListingAction, undefined);
  const [purpose, setPurpose] = useState(listing?.purpose ?? "SALE");
  const [city, setCity] = useState(listing?.city ?? "إربد");
  const [category, setCategory] = useState(listing?.category ?? "APARTMENT");
  const isLand = category === "LAND";
  return (
    <form action={action} className="card space-y-5 p-6">
      {listing && <input type="hidden" name="id" value={listing.id} />}
      <div>
        <label className="label">الصور (أول صورة هي الرئيسية)</label>
        <ImageUploader name="images" initial={listing ? parseImages(listing.images) : []} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="label">الغرض</label>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(PURPOSES).map(([k, v]) => (
              <label key={k} className={`cursor-pointer rounded-xl border p-2.5 text-center text-sm font-bold ${purpose === k ? "border-brand-600 bg-brand-50 text-brand-700" : "border-stone-300"}`}>
                <input type="radio" name="purpose" value={k} checked={purpose === k} onChange={() => setPurpose(k)} hidden />{v}
              </label>
            ))}
          </div>
        </div>
        <div>
          <label className="label">نوع العقار</label>
          <select name="category" value={category} onChange={(e) => setCategory(e.target.value)} className="input">
            {Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>
      <div><label className="label">عنوان الإعلان</label><input name="title" defaultValue={listing?.title} className="input" placeholder="مثال: شقة طابق ثاني 150م² قرب جامعة اليرموك" required /></div>
      <div className="grid gap-4 md:grid-cols-3">
        <div><label className="label">السعر (دينار أردني)</label><input name="price" type="number" min={1} defaultValue={listing?.price} className="input" required /></div>
        {purpose === "RENT" && (
          <div><label className="label">مدة الدفع</label>
            <select name="rentPeriod" defaultValue={listing?.rentPeriod ?? "MONTHLY"} className="input">
              {Object.entries(RENT_PERIODS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
        )}
        <div><label className="label">المساحة (م²)</label><input name="area" type="number" min={0} defaultValue={listing?.area ?? ""} className="input" /></div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div><label className="label">المدينة</label>
          <select name="city" value={city} onChange={(e) => setCity(e.target.value)} className="input">
            {ACTIVE_CITIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div><label className="label">المنطقة / الحي</label>
          <select name="neighborhood" defaultValue={listing?.neighborhood} className="input" required>
            {(CITIES[city] || []).map((n) => <option key={n}>{n}</option>)}
          </select>
        </div>
      </div>
      {isLand && (
        <fieldset className="space-y-4 rounded-2xl border border-brand-100 bg-brand-50/50 p-4">
          <legend className="px-2 text-sm font-extrabold text-brand-700">معلومات القطعة (من سند التسجيل)</legend>
          <p className="text-xs leading-6 text-stone-600">
            هاي المعلومات بتخلي المشتري يفتح قطعتك على خارطة دائرة الأراضي ويتأكد من موقعها وتنظيمها بنفسه، فالإعلان بصير موثوق أكثر وبيجيب جدية أعلى.
            موجودة على سند التسجيل، أو ابحث عنها على <a href={DLS_LINKS.map} target="_blank" rel="noopener" className="font-bold text-brand-700 underline">خارطة دائرة الأراضي</a>.
          </p>
          <div className="grid gap-4 md:grid-cols-3">
            <div><label className="label">مديرية التسجيل</label><input name="landDirectorate" defaultValue={listing?.landDirectorate ?? ""} className="input" placeholder="مثال: تسجيل أراضي إربد" /></div>
            <div><label className="label">القرية / الأراضي</label><input name="landVillage" defaultValue={listing?.landVillage ?? ""} className="input" placeholder="اسم القرية ورقمها" /></div>
            <div><label className="label">الحوض</label><input name="landBasin" defaultValue={listing?.landBasin ?? ""} className="input" placeholder="اسم الحوض ورقمه" /></div>
            <div><label className="label">الحي (إن وجد)</label><input name="landHay" defaultValue={listing?.landHay ?? ""} className="input" placeholder="رقم الحي" /></div>
            <div><label className="label">رقم القطعة</label><input name="landParcel" defaultValue={listing?.landParcel ?? ""} className="input" inputMode="numeric" /></div>
            <div><label className="label">التنظيم</label>
              <select name="landZoning" defaultValue={listing?.landZoning ?? ""} className="input">
                <option value="">-</option>{LAND_ZONINGS.map((z) => <option key={z}>{z}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">موقع القطعة (إحداثيات أو رابط جوجل ماب)</label>
            <input name="location" defaultValue={listing?.lat != null && listing?.lng != null ? `${listing.lat}, ${listing.lng}` : ""} className="input" dir="ltr" placeholder="32.5556, 35.8500" />
            <p className="mt-1 text-xs text-stone-500">من خارطة دائرة الأراضي: بعد ما تلاقي القطعة اضغط زر الذهاب لجوجل ماب وانسخ الرابط هون.</p>
          </div>
        </fieldset>
      )}
      <div className={`grid grid-cols-2 gap-4 md:grid-cols-4 ${isLand ? "hidden" : ""}`}>
        <div><label className="label">غرف النوم</label><input name="rooms" type="number" min={0} defaultValue={listing?.rooms ?? ""} className="input" /></div>
        <div><label className="label">الحمامات</label><input name="baths" type="number" min={0} defaultValue={listing?.baths ?? ""} className="input" /></div>
        <div><label className="label">الطابق</label>
          <select name="floor" defaultValue={listing?.floor ?? ""} className="input">
            <option value="">-</option>{FLOORS.map((f) => <option key={f}>{f}</option>)}
          </select>
        </div>
        <label className="flex items-end gap-2 pb-3 text-sm font-medium"><input type="checkbox" name="furnished" defaultChecked={listing?.furnished} className="h-5 w-5 accent-brand-600" /> مفروش</label>
      </div>
      <div><label className="label">الوصف</label><textarea name="description" rows={5} defaultValue={listing?.description} className="input" placeholder="اكتب التفاصيل: التشطيب، الإطلالة، الخدمات القريبة، المصعد، الموقف، التدفئة، الطاقة الشمسية..." /></div>
      {state?.error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      <button disabled={pending} className="btn-primary w-full md:w-auto">{pending ? "جاري الحفظ..." : listing ? "حفظ التعديلات" : "انشر الإعلان"}</button>
      <p className="text-xs text-stone-500">بنراجع الإعلان قبل النشر عشان نحافظ على جودة المنصة، وعادة بتنزل خلال ساعات.</p>
    </form>
  );
}
