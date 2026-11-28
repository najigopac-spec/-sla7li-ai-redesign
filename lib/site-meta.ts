import { PROJECT_FORMAT_SETTINGS } from "@/lib/project-format-settings";

/**
 * هويّةُ الموقعِ للمشاركةِ — **مصدرٌ واحدٌ** يقرأُه `app/layout.tsx` (metadata) و
 * `app/opengraph-image.tsx` (بطاقةُ المشاركة 1200×630). عند تثبيتِ عقدِ الهويةِ عدِّلْ
 * SITE_NAME/SITE_DESCRIPTION/SITE_THEME_COLOR هنا (لا في ملفّاتٍ متفرّقة) فتتّسقُ بطاقةُ
 * واتساب/تويتر مع العنوانِ والهيدرِ تلقائيًّا.
 *
 * الافتراضُ محايدٌ عمدًا (لا اسمَ منصّةٍ ولا مزوّد): المنصّةُ تستبدلُه باسمِ المشروعِ عندَ أوّلِ
 * بناء، وعقدُ الهويّةِ يثبّتُ اسمَ العلامةِ الحقيقيَّ هنا. للصفحةِ الشخصيّة/الحدث (دعوة، إعلان،
 * ملفّ شخصيّ) الاسمُ هو أسماءُ الأشخاصِ/الحدثِ الفعليّة لا اسمُ الفئةِ («دعوة الزفاف» ليس اسمًا).
 */
export const SITE_NAME = "Sla7li AI – صلّح لي";
export const SITE_DESCRIPTION = "منصة مغربية لتشخيص أعطال الأجهزة بالدارجة والوصول إلى الصنايعية المعتمدين.";
/** لونُ الثيم لشريطِ المتصفّح وبطاقةِ المشاركة — طابِقْه مع --primary في globals.css. */
export const SITE_THEME_COLOR = "#0e3a73";
/** لغة بطاقة المشاركة من إعدادات المشروع. */
export const SITE_OG_LOCALE = PROJECT_FORMAT_SETTINGS.ogLocale;
/** المساراتُ العامّةُ الثابتةُ في خريطةِ الموقع (`app/sitemap.ts`) — أضِفْ كلَّ صفحةٍ عامّةٍ جديدةٍ هنا. */
export const PUBLIC_ROUTES: readonly string[] = ["/", "/diagnose", "/request", "/craftsmen", "/craftsmen/register", "/privacy", "/terms"];

/**
 * الأصلُ المطلقُ للموقع (metadataBase). الترتيب: NEXT_PUBLIC_SITE_URL (يحقنُه النشرُ أو
 * يضبطُه المالك) ⇒ الأصل العامّ/المعاينة/المصادقة ⇒ VERCEL_URL/HOST ⇒ localhost محليًّا. الروابطُ النسبيّةُ في
 * openGraph.images وصورةُ `app/opengraph-image.tsx` تُحلُّ ضدَّه فتصيرُ مطلقةً في البطاقة.
 */
export function siteUrl(): URL {
  // The internal marker is outside customer-secret key syntax; origin uses the stored slug.
  // Published builds keep the owner's existing precedence below.
  const preview = process.env.__CODEYY_PREVIEW_SHARE_METADATA === "1"
    ? process.env.CODEYY_PREVIEW_ORIGIN?.trim() : undefined;
  const configured = preview || process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.CODEYY_PUBLIC_ORIGIN?.trim() || process.env.CODEYY_PREVIEW_ORIGIN?.trim() ||
    process.env.BETTER_AUTH_URL?.trim();
  const authority = process.env.VERCEL_URL || process.env.HOST;
  try {
    if (configured) return new URL(configured);
    // Parse an authority through WHATWG URL so IDNs and paths are canonicalized.
    if (authority) return new URL(`//${authority}`, "https://localhost");
  } catch {
    /* Invalid configured origin uses the local preview fallback. */
  }
  const local = new URL("http://localhost:3000");
  const port = process.env.PORT || "3000";
  const numericPort = Number(port);
  if (/^[0-9]+$/u.test(port) && Number.isInteger(numericPort) && numericPort >= 1 && numericPort <= 65535) {
    local.port = String(numericPort);
  }
  return local;
}

/** Next dev ignores metadataBase for automatic image routes; explicit URLs avoid that fallback. */
export function previewShareImages() {
  if (process.env.__CODEYY_PREVIEW_SHARE_METADATA !== "1" || !process.env.CODEYY_PREVIEW_ORIGIN) return {};
  return { images: [{ url: new URL("/opengraph-image", siteUrl()).href, width: 1200, height: 630, alt: SITE_NAME, type: "image/png" }] };
}
