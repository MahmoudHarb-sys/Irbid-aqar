import type { Metadata, Viewport } from "next";
import { Tajawal } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import { APP_NAME, APP_SHORT_NAME, APP_TAGLINE } from "@/lib/constants";
import Link from "next/link";
import RegisterSW from "@/components/RegisterSW";

const tajawal = Tajawal({ subsets: ["arabic", "latin"], weight: ["400", "500", "700", "800"], variable: "--font-tajawal" });

export const metadata: Metadata = {
  title: `${APP_NAME} | ${APP_TAGLINE}`,
  description: "منصة تجمع شركات الإسكان والعقارات في إربد والأردن: شقق وبيوت وأراضي للبيع والإيجار مع صور احترافية وتواصل مباشر عبر واتساب.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: APP_SHORT_NAME, statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#17724f", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={tajawal.variable}>
      <body className="min-h-screen font-sans">
        <Header />
        <main className="mx-auto max-w-6xl px-4 pb-16">{children}</main>
        <footer className="border-t border-stone-200 bg-white py-8 text-center text-sm text-stone-500">
          <div className="mb-2 flex flex-wrap justify-center gap-x-4 gap-y-2 px-4">
            <Link href="/listings">العقارات</Link>
            <Link href="/companies">الإسكانات</Link>
            <Link href="/register">سجّل شركتك مجاناً</Link>
            <Link href="/privacy">الخصوصية</Link>
            <Link href="/terms">الشروط</Link>
          </div>
          © {new Date().getFullYear()} {APP_NAME} · إربد، الأردن
        </footer>
        <RegisterSW />
      </body>
    </html>
  );
}
