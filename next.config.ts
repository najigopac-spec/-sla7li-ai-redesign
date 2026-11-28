import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  ...(process.env.PREVIEW_BASE_PATH ? { images: { loader: "custom", loaderFile: "./preview-image-loader.js" } } : {}),
  // المشروع يُبنى ويُعاين داخل حاوية معزولة على المنصّة.
  // أثناء التحقق فقط (NEXT_VALIDATE_BUILD) يُوجَّه ناتج البناء إلى مجلد معزول
  // حتى لا يصطدم مع .next الذي يستخدمه خادم المعاينة الحي (next dev).
  distDir: process.env.NEXT_VALIDATE_BUILD ? ".next-validate" : process.env.NEXT_PUBLISHED_BUILD ? ".next-published-stage" : ".next",

  // شارة أدوات التطوير («N» في زاوية الصفحة) ليست جزءًا من تطبيقك؛ تُطفأ بإعداد الإطار
  // الرسميّ. تراكب الأخطاء وسجلّ المتصفّح يبقيان كما هما.
  devIndicators: false,

  // أثناء المعاينة فقط (PREVIEW_BASE_PATH): الخادم يُقدَّم تحت مسار البروكسي،
  // فيولّد Next كل عناوينه (تنقّل RSC، _next، HMR) تحته فتمرّ عبر البروكسي
  // بدل ضرب جذر المنصّة (404). فارغ في البناء العادي والإنتاج.
  ...(process.env.PREVIEW_BASE_PATH
    ? { basePath: process.env.PREVIEW_BASE_PATH }
    : {}),
};

export default nextConfig;
