import { APP_NAME } from "@/lib/constants";

export const dynamic = "force-static";
export const metadata = { title: `ما في إنترنت | ${APP_NAME}` };

export default function OfflinePage() {
  return (
    <div className="mx-auto max-w-md space-y-4 pt-24 text-center">
      <p className="text-6xl">📶</p>
      <h1 className="text-2xl font-extrabold">ما في اتصال بالإنترنت</h1>
      <p className="text-stone-600">تأكد من الواي فاي أو بيانات الموبايل وجرّب كمان مرة.</p>
      {/* full page reload on purpose, to retry the network */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className="btn-primary inline-block">إعادة المحاولة</a>
    </div>
  );
}
