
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
      <body>
        <header className="site-header w-full border-b border-blue-100 bg-white">
          <div className="mx-auto flex min-h-16 w-full max-w-7xl items-center justify-between gap-3 px-3 py-2 sm:px-6">
            <Link href="/" className="flex min-w-0 shrink-0 items-center">
              <Image
                data-codeyy-brand-logo="true"
                unoptimized
                src="/logo.png?codeyy_logo_revision=c1672e20916dc26c199d4751"
                alt={SITE_NAME}
                width={1536}
                height={512}
                className="h-auto w-32 max-h-11 object-contain sm:w-40 sm:max-h-12 md:w-48"
                priority
              />
            </Link>

            <SiteNavigation />

            <Button asChild className="h-9 shrink-0 rounded-lg px-3 text-xs font-bold sm:h-10 sm:px-4 sm:text-sm">
              <Link href="/diagnose">شخّص العطل</Link>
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
