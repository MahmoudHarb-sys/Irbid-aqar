import { NextResponse } from "next/server";

// يربط الدومين بتطبيق أندرويد (Trusted Web Activity) عشان التطبيق يفتح بدون شريط المتصفح.
// القيم بتنحط بإعدادات الاستضافة بعد توليد التطبيق من PWABuilder:
//   ANDROID_PACKAGE_NAME            مثال: com.darna.app
//   ANDROID_SHA256_FINGERPRINTS     بصمة مفتاح التوقيع (أكثر من وحدة مفصولة بفاصلة)
export function GET() {
  const pkg = process.env.ANDROID_PACKAGE_NAME;
  const prints = (process.env.ANDROID_SHA256_FINGERPRINTS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!pkg || prints.length === 0) return NextResponse.json([]);
  return NextResponse.json([
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: { namespace: "android_app", package_name: pkg, sha256_cert_fingerprints: prints },
    },
  ]);
}
