import type { Metadata } from "next";
import { APP_NAME } from "@/lib/constants";
import SupportContact from "@/components/SupportContact";

export const metadata: Metadata = { title: `شروط الاستخدام | ${APP_NAME}` };

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-4 pt-8 leading-8">
      <h1 className="text-2xl font-extrabold">شروط الاستخدام</h1>
      <p className="text-sm text-stone-500">آخر تحديث: كانون الأول 2026</p>
      <p>باستخدامك لـ{APP_NAME} إنت موافق على الشروط التالية.</p>

      <h2 className="text-xl font-bold">دور المنصة</h2>
      <p>{APP_NAME} وسيط بيعرض الإعلانات وبيوصل الزبون بصاحب العقار. المنصة مش طرف بأي عملية بيع أو إيجار، والاتفاق والدفع بيصير مباشرة بين الطرفين. ننصح دايماً بمعاينة العقار والتأكد من الأوراق الرسمية قبل دفع أي مبلغ.</p>

      <h2 className="text-xl font-bold">التزامات المعلن</h2>
      <ul className="list-disc space-y-1 pr-6">
        <li>تكون المعلومات والصور والسعر صحيحة وحقيقية وتخص العقار نفسه.</li>
        <li>تكون مالك العقار أو مفوّض بالإعلان عنه.</li>
        <li>تحدّث الإعلان أو تعلّمه «تم البيع/التأجير» لما يخلص.</li>
        <li>ما تنشر محتوى مسيء أو مخالف للقوانين الأردنية.</li>
      </ul>

      <h2 className="text-xl font-bold">المراجعة والحذف</h2>
      <p>منراجع الإعلانات قبل نشرها، ومن حقنا نرفض أو نحذف أي إعلان أو حساب بخالف هاي الشروط أو فيه شبهة احتيال.</p>

      <h2 className="text-xl font-bold">الصور</h2>
      <p>برفعك للصور إنت بتأكد إنه إلك حق استخدامها، وبتسمح للمنصة تعرضها ضمن إعلانك. صور التصوير الاحترافي اللي بتوفرها المنصة بتستخدم ضمن المنصة حسب الاتفاق مع صاحب العقار.</p>

      <h2 className="text-xl font-bold">حذف الحساب</h2>
      <p>بتقدر تحذف حسابك بأي وقت من لوحة التحكم.</p>

      <h2 className="text-xl font-bold">التواصل</h2>
      <p><SupportContact /></p>
    </article>
  );
}
