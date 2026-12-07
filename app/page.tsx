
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
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-bl from-[#063d2b] via-[#08764d] to-[#13a36b] px-4 py-10 text-white sm:px-6 sm:py-14 md:py-20">
        <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

        <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-12">
          <div className="order-1 min-w-0 space-y-5 sm:space-y-6">
            <span className="inline-block rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold sm:text-sm">
              🇲🇦 مساعدك التقني الذكي في المغرب
            </span>

            <h1 className="text-3xl font-black leading-tight sm:text-4xl md:text-6xl">
              العطل عندك؟
              <br />
              <span className="text-[#a8f2c7]">الحل عندنا!</span>
            </h1>

            <p className="max-w-xl text-sm leading-8 text-green-50 sm:text-base md:text-lg">
              وصف لينا العطل بالدارجة وصيفط تصويرة،
              نعطيوك تشخيص محتمل ونصائح السلامة،
              ونعاونوك تلقى صنايعي فمدينتك.
            </p>

            <div className="flex flex-wrap gap-3">
              <Button asChild className="h-12 rounded-xl bg-white px-5 font-black text-green-800 hover:bg-green-50">
                <Link href="/diagnose">🤖 شخّص العطل</Link>
              </Button>

              <Button asChild variant="outline" className="h-12 rounded-xl border-white/50 bg-white/10 px-5 font-bold text-white hover:bg-white/20 hover:text-white">
                <Link href="/craftsmen">ابحث عن صنايعي</Link>
              </Button>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-xs text-green-100 sm:text-sm">
              <span>✓ سهل الاستعمال</span>
              <span>✓ العربية والدارجة</span>
              <span>✓ موجّه للمغرب</span>
            </div>
          </div>

          <div className="relative order-2 mx-auto aspect-[4/3] w-full max-w-lg overflow-hidden rounded-3xl border-2 border-white/30 bg-white/10 shadow-2xl md:aspect-[5/4]">
            <Image
              src="/a_polished_high_contrast_promotional_banner_in_a.png"
              fill
              priority
              sizes="(min-width: 768px) 45vw, 92vw"
              className="object-cover"
              alt="منصة صلّح لي لخدمات الإصلاح"
            />
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-8 text-center sm:mb-10">
          <span className="text-sm font-bold text-green-700">خدمات Sla7li AI</span>
          <h2 className="mt-3 text-2xl font-black sm:text-3xl md:text-4xl">
            شنو المشكل اللي عندك؟
          </h2>
          <p className="mt-3 text-sm leading-7 text-gray-500 sm:text-base">
            اختار المجال المناسب وابدأ تشخيص العطل
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 md:grid-cols-3 xl:grid-cols-6">
          {services.map(([icon, title, description]) => (
            <Link
              key={title}
              href="/diagnose"
              className="group rounded-2xl border border-green-100 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:border-green-300 hover:shadow-xl sm:rounded-3xl sm:p-5"
            >
              <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-2xl transition group-hover:bg-green-100 sm:h-14 sm:w-14 sm:rounded-2xl sm:text-3xl">
                {icon}
              </span>
              <h3 className="text-base font-black sm:text-lg">{title}</h3>
              <p className="mt-2 text-xs leading-6 text-gray-500 sm:text-sm">
                {description}
              </p>
              <span className="mt-3 inline-block text-sm font-bold text-green-700">
                شخّص العطل ←
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-white px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 text-center sm:mb-10">
            <span className="text-sm font-bold text-green-700">طريقة الاستعمال</span>
            <h2 className="mt-3 text-2xl font-black sm:text-3xl md:text-4xl">
              كيفاش كيخدم Sla7li AI؟
            </h2>
          </div>

          <ol className="grid grid-cols-1 gap-4 md:grid-cols-3 sm:gap-5">
            {steps.map(([icon, title, description], i) => (
              <li
                key={title}
                className="rounded-2xl border border-green-100 bg-[#f7fbf8] p-5 transition hover:-translate-y-1 hover:shadow-lg sm:rounded-3xl sm:p-7"
              >
                <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-green-700 text-2xl text-white sm:mb-5 sm:h-14 sm:w-14 sm:rounded-2xl">
                  {icon}
                </span>
                <span className="text-xs font-bold text-green-700">
                  الخطوة {formatNumber(i + 1)}
                </span>
                <h3 className="mt-2 text-lg font-black sm:text-xl">{title}</h3>
                <p className="mt-3 text-sm leading-8 text-gray-600">{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CRAFTSMEN */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-sm font-bold text-green-700">شبكة الحرفيين</span>
            <h2 className="mt-2 text-2xl font-black sm:text-3xl">
              حرفيون معتمدون
            </h2>
            <p className="mt-2 text-sm text-gray-500">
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
          <div className="rounded-2xl border border-green-100 bg-white p-6 text-center shadow-sm sm:rounded-3xl sm:p-8">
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
      <section className="px-4 pb-12 sm:px-6 sm:pb-16">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-l from-green-900 to-green-700 p-6 text-white sm:p-8 md:flex-row md:items-center md:p-12">
          <div>
            <h2 className="text-2xl font-black sm:text-3xl">واش نتا صنايعي؟ 🛠️</h2>
            <p className="mt-3 max-w-xl text-sm leading-8 text-green-100 sm:mt-4 sm:text-base">
              سجّل فـ Sla7li AI، عرّف الناس بالخدمات ديالك وساعد الزبناء يلقاوك.
            </p>
          </div>
          <Button asChild className="h-12 rounded-xl bg-white px-6 font-black text-green-800 hover:bg-green-50">
            <Link href="/craftsmen/register">سجّل كصنايعي</Link>
          </Button>
        </div>
      </section>

      {/* SAFETY */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 sm:pb-16">
        <div className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm sm:rounded-3xl sm:p-6">
          <SafetyNote useId="use:6c19e5b5-c0c8-4520-80b7-30898e2baf20" />
        </div>
      </section>
    </main>
  );
}
