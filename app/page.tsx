
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SafetyNote } from "@/components/safety-note";
import { formatNumber } from "@/lib/format";

const steps = [
  ["اختار الجهاز", "حدّد الجهاز اللي فيه العطل"],
  ["وصف العطل", "شرح لينا المشكل بالدارجة أو العربية، وزيد تصويرة إلا بغيتي"],
  ["خود التشخيص", "شوف التشخيص المحتمل ونصائح السلامة، ولقى صنايعي قريب ليك"],
];

const services = [
  ["⚡", "الكهرباء", "أعطال الكهرباء والإنارة"],
  ["🚿", "السباكة", "تسربات المياه والأنابيب"],
  ["❄️", "التبريد", "الثلاجات والمكيفات"],
  ["📺", "الإلكترونيات", "التلفاز والأجهزة الإلكترونية"],
  ["🧺", "الأجهزة المنزلية", "الغسالات والأجهزة المنزلية"],
  ["💻", "الحاسوب", "مشاكل الكمبيوتر والإنترنت"],
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f5faf7] text-[#153c2d]" dir="rtl">

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-green-100 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-700 text-2xl text-white shadow-lg">
              🔧
            </span>
            <span>
              <strong className="block text-xl font-black text-green-800">Sla7li AI</strong>
              <small className="text-xs text-gray-500">صلّح لي بالذكاء الاصطناعي</small>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-bold md:flex">
            <Link href="/" className="text-green-700">الرئيسية</Link>
            <Link href="/diagnose" className="hover:text-green-700">تشخيص الأعطال</Link>
            <Link href="/craftsmen" className="hover:text-green-700">الصنايعية</Link>
            <Link href="/craftsmen/register" className="hover:text-green-700">سجّل كصنايعي</Link>
          </nav>

          <Button asChild className="rounded-xl bg-green-700 font-bold hover:bg-green-800">
            <Link href="/diagnose">ابدأ الآن</Link>
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-bl from-[#063d2b] via-[#08764d] to-[#13a36b] px-5 py-16 text-white md:py-24">
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">

          <div className="space-y-7">
            <span className="inline-block rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-bold">
              🇲🇦 مساعدك التقني الذكي في المغرب
            </span>

            <h1 className="text-4xl font-black leading-tight md:text-6xl">
              العطل عندك؟
              <br />
              <span className="text-[#a8f2c7]">الحل عندنا!</span>
            </h1>

            <p className="max-w-xl text-lg leading-9 text-green-50">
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

            <div className="flex flex-wrap gap-5 pt-3 text-sm text-green-100">
              <span>✓ سهل الاستعمال</span>
              <span>✓ باللغة العربية والدارجة</span>
              <span>✓ موجّه للمغرب</span>
            </div>
          </div>

          {/* Existing image */}
          <div className="relative h-[300px] overflow-hidden rounded-[2rem] border border-white/20 bg-white/10 shadow-2xl md:h-[430px]">
            <Image
              src="/a_polished_high_contrast_promotional_banner_in_a.png"
              fill
              priority
              sizes="(min-width:1024px) 45vw, 100vw"
              className="object-cover"
              alt="أدوات إصلاح وأجهزة منزلية في ورشة"
            />
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="mx-auto max-w-7xl px-5 py-20">
        <div className="mb-12 text-center">
          <span className="font-bold text-green-700">خدمات Sla7li AI</span>
          <h2 className="mt-3 text-3xl font-black md:text-4xl">
            شنو المشكل اللي عندك؟
          </h2>
          <p className="mt-4 text-gray-500">
            اختار المجال المناسب وابدأ تشخيص العطل
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map(([icon, title, description]) => (
            <Link
              key={title}
              href="/diagnose"
              className="group rounded-3xl border border-green-100 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:border-green-300 hover:shadow-xl"
            >
              <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-3xl transition group-hover:bg-green-100">
                {icon}
              </span>
              <h3 className="text-xl font-black">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-gray-500">{description}</p>
              <span className="mt-5 inline-block font-bold text-green-700">
                شخّص العطل ←
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white px-5 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <span className="font-bold text-green-700">طريقة الاستعمال</span>
            <h2 className="mt-3 text-3xl font-black md:text-4xl">كيفاش كيخدم Sla7li AI؟</h2>
          </div>

          <ol className="grid gap-5 md:grid-cols-3">
            {steps.map(([title, description], i) => (
              <li
                key={title}
                className="rounded-3xl border border-green-100 bg-[#f7fbf8] p-7"
              >
                <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-700 text-xl font-black text-white">
                  {formatNumber(i + 1)}
                </span>
                <h3 className="text-xl font-black">{title}</h3>
                <p className="mt-3 leading-8 text-gray-600">{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Craftsmen */}
      <section className="mx-auto max-w-7xl px-5 py-20">
        <div className="rounded-[2rem] bg-gradient-to-l from-green-900 to-green-700 p-8 text-white md:p-12">
          <div className="flex flex-col items-start justify-between gap-7 md:flex-row md:items-center">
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
        </div>
      </section>

      {/* Safety */}
      <section className="mx-auto max-w-7xl px-5 pb-16">
        <div className="rounded-3xl border border-green-100 bg-white p-6 shadow-sm">
          <SafetyNote useId="use:6c19e5b5-c0c8-4520-80b7-30898e2baf20" />
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#073d2c] px-5 py-10 text-center text-white">
        <div className="text-2xl font-black">Sla7li AI 🔧</div>
        <p className="mt-3 text-sm text-green-100">
          التكنولوجيا لخدمتك، والحلول أقرب ليك.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-6 text-sm text-green-100">
          <Link href="/">الرئيسية</Link>
          <Link href="/diagnose">تشخيص الأعطال</Link>
          <Link href="/craftsmen">الصنايعية</Link>
        </div>
        <p className="mt-7 text-xs text-green-200">
          © 2026 Sla7li AI - جميع الحقوق محفوظة
        </p>
      </footer>
    </main>
  );
}
