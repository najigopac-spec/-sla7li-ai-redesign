
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SafetyNote } from "@/components/safety-note";
import { CraftsmanCard } from "@/components/craftsman-card";
import { listCraftsmen } from "@/lib/directory";
import { formatNumber } from "@/lib/format";

const services = [
  ["⚡", "الكهرباء والإنارة", "إصلاح الأعطال الكهربائية والإنارة"],
  ["🚿", "السباكة", "تسربات المياه وإصلاح الأنابيب"],
  ["❄️", "التبريد", "الثلاجات والمكيفات والمجمدات"],
  ["📺", "الإلكترونيات", "التلفاز والأجهزة الإلكترونية"],
  ["🧺", "الأجهزة المنزلية", "الغسالات والأفران وأجهزة المنزل"],
  ["💻", "الحاسوب", "مشاكل الحاسوب والإنترنت"],
] as const;

const steps = [
  ["📝", "وصف لينا العطل", "شرح لينا المشكل بالدارجة أو العربية، وزيد تصويرة إلا بغيتي"],
  ["🤖", "خود تشخيص محتمل", "شوف التحليل الأولي ونصائح السلامة"],
  ["🛠️", "لقى الصنايعي المناسب", "تصفح الحرفيين المعتمدين فمدينتك"],
] as const;

export default async function Home() {
  const craftsmen = await listCraftsmen({
    city: "",
    specialty: "",
    offset: 0,
    limit: 4,
  }).catch(() => []);

  return (
    <main
      className="min-h-screen overflow-hidden bg-[#f5faf7] text-[#153c2d]"
      dir="rtl"
    >
      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-green-100 bg-white/95 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-700 text-2xl text-white shadow-lg">
              🔧
            </span>
            <span>
              <strong className="block text-xl font-black text-green-800">
                Sla7li AI
              </strong>
              <small className="text-xs text-gray-500">
                صلّح لي
              </small>
            </span>
          </Link>

          <nav className="hidden items-center gap-5 text-sm font-bold lg:flex">
            <Link href="/" className="text-green-700">الرئيسية</Link>
            <Link href="/diagnose" className="hover:text-green-700">تشخيص الأعطال</Link>
            <Link href="/craftsmen" className="hover:text-green-700">الحرفيون</Link>
            <Link href="/request" className="hover:text-green-700">طلبات الإصلاح</Link>
            <Link href="/craftsmen/register" className="hover:text-green-700">سجّل كصنايعي</Link>
          </nav>

          <div className="flex items-center gap-2">
            <Button asChild variant="outline" className="hidden rounded-xl sm:inline-flex">
              <Link href="/login">دخول</Link>
            </Button>
            <Button asChild className="rounded-xl bg-green-700 font-bold hover:bg-green-800">
              <Link href="/diagnose">ابدأ الآن</Link>
            </Button>
          </div>
        </div>

        <nav className="flex gap-5 overflow-x-auto border-t border-green-50 px-4 py-2 text-xs font-bold text-gray-600 lg:hidden">
          <Link className="shrink-0" href="/diagnose">تشخيص الأعطال</Link>
          <Link className="shrink-0" href="/craftsmen">الحرفيون</Link>
          <Link className="shrink-0" href="/request">طلبات الإصلاح</Link>
          <Link className="shrink-0" href="/craftsmen/register">التسجيل</Link>
        </nav>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-bl from-[#063d2b] via-[#08764d] to-[#13a36b] px-5 py-12 text-white md:py-20">
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2">
          <div className="space-y-6">
            <span className="inline-block rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-bold">
              🇲🇦 مساعدك التقني الذكي في المغرب
            </span>

            <h1 className="text-4xl font-black leading-tight md:text-6xl">
              العطل عندك؟
              <br />
              <span className="text-[#a8f2c7]">الحل عندنا!</span>
            </h1>

            <p className="max-w-xl text-base leading-8 text-green-50 md:text-lg">
              وصف لينا العطل بالدارجة وصيفط تصويرة،
              نعطيوك تشخيص محتمل ونصائح السلامة،
              ونعاونوك تلقى صنايعي فمدينتك.
            </p>

            <div className="flex flex-wrap gap-3">
              <Button asChild className="h-12 rounded-xl bg-white px-6 font-black text-green-800 hover:bg-green-50">
                <Link href="/diagnose">🤖 شخّص العطل</Link>
              </Button>

              <Button asChild variant="outline" className="h-12 rounded-xl border-white/50 bg-white/10 px-6 font-bold text-white hover:bg-white/20 hover:text-white">
                <Link href="/craftsmen">ابحث عن صنايعي</Link>
              </Button>
            </div>

            <div className="flex flex-wrap gap-5 pt-2 text-sm text-green-100">
              <span>✓ سهل الاستعمال</span>
              <span>✓ العربية والدارجة</span>
              <span>✓ موجّه للمغرب</span>
            </div>
          </div>

          <div className="relative mx-auto h-[290px] w-full max-w-xl overflow-hidden rounded-[2rem] border-4 border-white/30 bg-white/10 shadow-2xl sm:h-[390px]">
            <Image
              src="/a_polished_high_contrast_promotional_banner_in_a.png"
              fill
              priority
              sizes="(min-width:1024px) 45vw, 100vw"
              className="object-cover"
              alt="منصة صلّح لي لخدمات الإصلاح"
            />
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:py-20">
        <div className="mb-10 text-center">
          <span className="font-bold text-green-700">خدمات Sla7li AI</span>
          <h2 className="mt-3 text-3xl font-black md:text-4xl">
            شنو المشكل اللي عندك؟
          </h2>
          <p className="mt-4 text-gray-500">
            اختار المجال المناسب وابدأ تشخيص العطل
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          {services.map(([icon, title, description]) => (
            <Link
              key={title}
              href="/diagnose"
              className="group rounded-3xl border border-green-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-green-300 hover:shadow-xl sm:p-6"
            >
              <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-3xl transition group-hover:bg-green-100">
                {icon}
              </span>
              <h3 className="text-base font-black sm:text-lg">{title}</h3>
              <p className="mt-2 text-xs leading-6 text-gray-500 sm:text-sm">
                {description}
              </p>
              <span className="mt-4 inline-block text-sm font-bold text-green-700">
                شخّص العطل ←
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-white px-5 py-16 md:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 text-center">
            <span className="font-bold text-green-700">طريقة الاستعمال</span>
            <h2 className="mt-3 text-3xl font-black md:text-4xl">
              كيفاش كيخدم Sla7li AI؟
            </h2>
          </div>

          <ol className="grid gap-5 md:grid-cols-3">
            {steps.map(([icon, title, description], i) => (
              <li
                key={title}
                className="rounded-3xl border border-green-100 bg-[#f7fbf8] p-7 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-700 text-2xl text-white">
                  {icon}
                </span>
                <span className="text-xs font-bold text-green-700">
                  الخطوة {formatNumber(i + 1)}
                </span>
                <h3 className="mt-2 text-xl font-black">{title}</h3>
                <p className="mt-3 leading-8 text-gray-600">{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* VERIFIED CRAFTSMEN */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:py-20">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-bold text-green-700">شبكة الحرفيين</span>
            <h2 className="mt-2 text-3xl font-black">
              حرفيون معتمدون
            </h2>
            <p className="mt-3 text-sm text-gray-500">
              حرفيون ظاهرون في دليل المنصة
            </p>
          </div>
          <Button asChild variant="outline" className="rounded-xl">
            <Link href="/craftsmen">شوف جميع الحرفيين ←</Link>
          </Button>
        </div>

        {craftsmen.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {craftsmen.map((entry) => (
              <CraftsmanCard key={entry.id} entry={entry} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-green-100 bg-white p-8 text-center shadow-sm">
            <div className="text-4xl">🛠️</div>
            <h3 className="mt-3 text-lg font-black">دليل الحرفيين</h3>
            <p className="mt-2 text-sm leading-7 text-gray-500">
              تقدر تتصفح الحرفيين المعتمدين أو تسجل باش تنضم للمنصة.
            </p>
            <Button asChild className="mt-5 rounded-xl bg-green-700">
              <Link href="/craftsmen">تصفح الحرفيين</Link>
            </Button>
          </div>
        )}
      </section>

      {/* CRAFTSMAN REGISTRATION */}
      <section className="px-5 pb-16">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-7 rounded-[2rem] bg-gradient-to-l from-green-900 to-green-700 p-8 text-white md:flex-row md:items-center md:p-12">
          <div>
            <h2 className="text-3xl font-black">واش نتا صنايعي؟ 🛠️</h2>
            <p className="mt-4 max-w-xl leading-8 text-green-100">
              سجّل فـ Sla7li AI، عرّف الناس بالخدمات ديالك وساعد الزبناء يلقاوك.
            </p>
          </div>
          <Button asChild className="h-12 rounded-xl bg-white px-7 font-black text-green-800 hover:bg-green-50">
            <Link href="/craftsmen/register">سجّل كصنايعي</Link>
          </Button>
        </div>
      </section>

      {/* SAFETY */}
      <section className="mx-auto max-w-7xl px-5 pb-16">
        <div className="rounded-3xl border border-green-100 bg-white p-6 shadow-sm">
          <SafetyNote useId="use:6c19e5b5-c0c8-4520-80b7-30898e2baf20" />
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#073d2c] px-5 py-10 text-center text-white">
        <div className="text-2xl font-black">Sla7li AI 🔧</div>
        <p className="mt-3 text-sm text-green-100">
          التكنولوجيا لخدمتك، والحلول أقرب ليك.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-5 text-sm text-green-100">
          <Link href="/">الرئيسية</Link>
          <Link href="/diagnose">تشخيص الأعطال</Link>
          <Link href="/craftsmen">الحرفيون</Link>
          <Link href="/request">طلبات الإصلاح</Link>
          <Link href="/privacy">سياسة الخصوصية</Link>
          <Link href="/terms">شروط الاستخدام</Link>
        </div>

        <p className="mt-7 text-xs text-green-200">
          © 2026 Sla7li AI - جميع الحقوق محفوظة
        </p>
      </footer>
    </main>
  );
}
