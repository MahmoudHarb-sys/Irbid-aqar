import Link from "next/link";
import { getUser } from "@/lib/auth";
import { APP_NAME } from "@/lib/constants";
import { logoutAction } from "@/app/actions/auth";

export default async function Header() {
  const user = await getUser();
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-xl font-extrabold text-brand-700">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white">د</span>
          {APP_NAME}
        </Link>
        <nav className="hidden items-center gap-5 text-sm font-medium text-stone-700 md:flex">
          <Link href="/listings?purpose=SALE">للبيع</Link>
          <Link href="/listings?purpose=RENT">للإيجار</Link>
          <Link href="/companies">الإسكانات والشركات</Link>
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <>
              {user.role === "ADMIN" && (
                <Link href="/admin" className="btn-outline">الإدارة</Link>
              )}
              <Link href="/dashboard" className="btn-primary">لوحتي</Link>
              <form action={logoutAction}>
                <button className="btn text-stone-500 hover:text-stone-800">خروج</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/register" className="hidden text-sm font-medium text-stone-600 hover:text-brand-700 sm:inline">أضف عقارك</Link>
              <Link href="/login" className="text-sm font-medium text-stone-600 hover:text-brand-700">دخول</Link>
              <Link href="/listings" className="btn-primary">🔍 ابحث</Link>
            </>
          )}
        </div>
      </div>
      <nav className="flex justify-around border-t border-stone-100 py-2 text-sm md:hidden">
        <Link href="/listings?purpose=RENT">للإيجار</Link>
        <Link href="/listings?purpose=SALE">للبيع</Link>
        <Link href="/companies">الإسكانات</Link>
        {!user && <Link href="/register" className="text-stone-500">أضف عقارك</Link>}
      </nav>
    </header>
  );
}
