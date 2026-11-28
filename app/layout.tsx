import CodeyyMadeWithBadge from "./codeyy-made-with";
import { PROJECT_FORMAT_SETTINGS } from "@/lib/project-format-settings";
import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { SiteFooter } from '@/components/site-footer';
import { MobileTabBar } from '@/components/mobile-tab-bar';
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

// الاتجاه واللغة من إعدادات المشروع المشتركة.
// التصميم **ثنائيُّ الاتجاه**: يعمل صحيحًا في الحالتين بتبديل dir/lang فقط.
const APP_LOCALE = PROJECT_FORMAT_SETTINGS.appLocale;
const DIR = PROJECT_FORMAT_SETTINGS.direction;

// بطاقةُ المشاركة (واتساب/تويتر) كاملةٌ منذ الولادة: metadataBase يجعلُ روابطَ الصورِ مطلقةً،
// وصورةُ og تأتي من app/opengraph-image.tsx. previewShareImages يربطُها بالأصل المحقون
// في المعاينة عند تفعيلها؛ لا تثبّت نطاقًا يدويًّا. الاسمُ/الوصفُ/اللونُ من lib/site-meta.ts.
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // الخطوطُ مُستضافةٌ ذاتيًّا عبر lib/fonts.ts (next/font/local) — fontClassName يضبطُ
    // var(--font-display-ar)/var(--font-body-ar) على الجذر. لا Google Fonts (<link>/@import).
    <html lang={APP_LOCALE} dir={DIR} className={fontClassName}>
      <body>
        <header className="site-header" data-design-section="site_header"><div className="site-container header-row">
          <Link href="/" className="brand" data-project-use="use:6184a019-c586-4233-b230-a99539f7b9aa"><Image data-codeyy-brand-logo="true" unoptimized data-project-use="use:62a69e13-e608-4a29-b253-86fe48215257" src="/logo.png?codeyy_logo_revision=c1672e20916dc26c199d4751" alt={SITE_NAME} width={1536} height={512} className="brand-image" /></Link>
          <SiteNavigation />
          <Button asChild className="site-button header-action"><Link href="/diagnose">شخّص العطل</Link></Button>
        </div></header>
        {children}
        <SiteFooter />
        <CodeyyMadeWithBadge />
        <MobileTabBar />
      </body>
    </html>
  );
}
