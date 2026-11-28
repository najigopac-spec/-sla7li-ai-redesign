import type { Metadata } from "next";
import Link from "next/link";
import { NotFoundLanguage } from "../components/not-found-language";

/** The URL's /ar or /en prefix selects the copy; other URLs inherit html lang.
 * The client child reads only the pathname. The page retains server metadata.
 */
export const metadata: Metadata = { title: "404" };

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center gap-4 p-6 text-center">
      <NotFoundLanguage />
      <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">404</span>
      <div data-not-found="ar" lang="ar" dir="rtl" className="flex flex-col items-center gap-4">
        <h1 className="text-3xl font-semibold text-foreground">هذه الصفحة غير موجودة</h1>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          العودة إلى الرئيسية
        </Link>
      </div>
      <div data-not-found="en" lang="en" dir="ltr" className="flex flex-col items-center gap-4">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">This page could not be found</h1>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
