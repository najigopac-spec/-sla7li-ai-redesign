import CodeyyMadeWithBadge from "./codeyy-made-with";
import { PROJECT_FORMAT_SETTINGS } from "@/lib/project-format-settings";
import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SiteFooter } from "@/components/site-footer";
import { MobileTabBar } from "@/components/mobile-tab-bar";
import { SiteNavigation } from "@/components/site-navigation";
import { fontClassName } from "@/lib/fonts";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_OG_LOCALE,
  SITE_THEME_COLOR,
  previewShareImages,
  siteUrl,
} from "@/lib/site-meta";
import "./globals.css";

const APP_LOCALE = PROJECT_FORMAT_SETTINGS.appLocale;
const DIR = PROJECT_FORMAT_SETTINGS.direction;

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  openGraph: {
    ...previewShareImages(),
    type: "website",
    locale: SITE_OG_LOCALE,
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    ...previewShareImages(),
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: SITE_THEME_COLOR,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang={APP_LOCALE} dir={DIR} className={fontClassName}>
      <body className="min-w-0 overflow-x-hidden">
        <div className="hidden w-full bg-[#062b68] text-white md:block">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-5 py-2 text-sm font-bold">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <a href="tel:+212632327113" dir="ltr" className="hover:text-orange-200">☎ 06 32 32 71 13</a>
              <a href="mailto:contact@sla7li.ma" className="hover:text-orange-200">✉ contact@sla7li.ma</a>
              <span>دعم ومساعدة للزبناء</span>
            </div>
            <span>🇲🇦 منصة مغربية للإصلاح وتشخيص الأعطال</span>
          </div>
        </div>

        <header className="site-header w-full border-b border-blue-100 bg-white">
          <div className="mx-auto flex min-h-[76px] w-full max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:px-5 md:gap-5">
            <Link href="/" aria-label="Sla7li AI - الصفحة الرئيسية" className="flex min-w-0 shrink-0 items-center">
              <Image
                data-codeyy-brand-logo="true"
                unoptimized
                src="/logo.png?codeyy_logo_revision=c1672e20916dc26c199d4751"
                alt={SITE_NAME}
                width={512}
                height={171}
                className="h-auto w-[118px] max-h-11 object-contain sm:w-36 md:w-44"
                priority
              />
            </Link>

            <div className="hidden min-w-0 flex-1 md:block">
              <SiteNavigation />
            </div>

            <Button asChild className="h-10 shrink-0 rounded-xl bg-[#f47721] px-3 text-xs font-black text-white hover:bg-[#df6412] sm:px-4 sm:text-sm">
              <Link href="/diagnose">🤖 شخّص العطل</Link>
            </Button>
          </div>
        </header>

        {children}

        <SiteFooter />
        <CodeyyMadeWithBadge />
        <MobileTabBar />
      </body>
    </html>
  );
}
