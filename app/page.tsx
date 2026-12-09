import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SafetyNote } from "@/components/safety-note";
import { CraftsmanCard } from "@/components/craftsman-card";
import { listCraftsmen } from "@/lib/directory";

const services = [
  { icon: "❄️", title: "التبريد والمكيفات", detail: "إصلاح الثلاجات والمكيفات", href: "/diagnose" },
  { icon: "📺", title: "التلفاز والشاشات", detail: "إصلاح التلفاز والشاشات", href: "/diagnose" },
  { icon: "📡", title: "البارابول", detail: "تركيب وضبط أجهزة الاستقبال", href: "/diagnose" },
  { icon: "🧺", title: "الأجهزة المنزلية", detail: "الغسالات والأفران وغيرها", href: "/diagnose" },
  { icon: "📱", title: "الهواتف الذكية", detail: "إصلاح الهواتف والأجهزة الذكية", href: "/diagnose" },
  { icon: "💻", title: "الحواسيب والإنترنت", detail: "إصلاح الحواسيب والشبكات", href: "/diagnose" },
];

const benefits = [
  ["🎧", "دعم ومساعدة", "على مدار الساعة"],
  ["🧑‍🔧", "صنايعية محترفين", "ومعتمدين"],
  ["📍", "تغطية شاملة", "في المغرب"],
] as const;

const steps = [
  ["01", "وصف لينا العطل", "شرح المشكل بالدارجة أو العربية، ويمكنك إضافة صورة."],
  ["02", "خود تشخيص محتمل", "احصل على تحليل أولي ونصائح السلامة."],
  ["03", "لقى الصنايعي المناسب", "تصفح الحرفيين واختار الخدمة المناسبة."],
] as const;

export default async function Home() {
  const craftsmen = await listCraftsmen({
    city: "",
    specialty: "",
    offset: 0,
    limit: 4,
  }).catch(() => []);

  return (
    <main className="min-w-0 overflow-x-hidden bg-[#f3f7fc] text-[#082b62]" dir="rtl">
      {/* Hero banner */}
      <section className="relative bg-gradient-to-b from-[#dcecff] via-[#f3f7fc] to-[#f3f7fc] px-3 pb-8 pt-4 sm:px-5 sm:pb-12 sm:pt-6">
        <div className="mx-auto max-w-7xl">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border-4 border-white bg-[#0a367b] shadow-[0_18px_55px_rgba(8,43,98,0.22)] sm:aspect-[16/8] sm:rounded-[2rem] sm:border-[6px]">
            <Image
              src="/a_polished_high_contrast_promotional_banner_in_a.png"
              alt="Sla7li AI - منصة مغربية لتشخيص الأعطال والإصلاح"
              fill
              priority
              sizes="(min-width: 1280px) 1200px, 100vw"
              className="object-cover"
            />
          </div>

          <div className="relative z-10 mx-auto -mt-5 max-w-5xl rounded-2xl border border-blue-100 bg-white p-3 shadow-[0_12px_35px_rgba(8,43,98,0.16)] sm:-mt-8 sm:rounded-3xl sm:p-4">
            <div className="flex flex-col items-center justify-between gap-3 sm:flex-row sm:gap-5">
              <div className="min-w-0 text-center sm:text-right">
                <p className="text-xs font-black text-orange-600 sm:text-sm">مرحبا بك في Sla7li AI</p>
                <h1 className="mt-1 text-lg font-black text-[#082b62] sm:text-2xl">شخّص العطل ديالك بسهولة</h1>
                <p className="mt-1 text-xs leading-6 text-slate-500 sm:text-sm">اكتب نوع الجهاز والمشكل، وابدأ التشخيص الأولي.</p>
              </div>
              <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
                <Button asChild className="h-12 rounded-xl bg-[#f47721] px-6 font-black text-white hover:bg-[#df6412]">
                  <Link href="/diagnose">🔎 شخّص العطل الآن</Link>
                </Button>
                <Button asChild variant="outline" className="h-12 rounded-xl border-blue-200 bg-white px-6 font-black text-[#082b62] hover:bg-blue-50">
                  <Link href="/request">🛠️ اطلب إصلاح</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="mx-auto max-w-7xl px-3 py-9 sm:px-5 sm:py-14">
        <div className="mb-6 text-center sm:mb-9">
          <span className="text-xs font-black text-orange-600 sm:text-sm">خدمات Sla7li AI</span>
          <h2 className="mt-2 text-2xl font-black text-[#082b62] sm:text-3xl">اختار الخدمة اللي محتاج</h2>
          <p className="mt-2 text-sm text-slate-500">مجموعة من خدمات الإصلاح والصيانة في المغرب</p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
          {services.map((service) => (
            <Link
              key={service.title}
              href={service.href}
              className="group flex min-h-[150px] flex-col items-center justify-center rounded-2xl border border-blue-100 bg-white p-3 text-center shadow-[0_5px_18px_rgba(8,43,98,0.07)] transition hover:-translate-y-1 hover:border-orange-300 hover:shadow-lg sm:min-h-[175px] sm:rounded-3xl sm:p-4"
            >
              <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-3xl shadow-inner sm:h-16 sm:w-16 sm:text-4xl">{service.icon}</span>
              <h3 className="text-sm font-black leading-6 text-[#082b62] sm:text-base">{service.title}</h3>
              <p className="mt-1 text-[11px] leading-5 text-slate-500 sm:text-xs">{service.detail}</p>
              <span className="mt-2 text-xs font-black text-orange-600">اكتشف الخدمة ←</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Benefits ribbon */}
      <section className="bg-[#062b68] px-3 py-7 text-white sm:px-5 sm:py-9">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-3">
          {benefits.map(([icon, title, detail], index) => (
            <div key={title} className={`flex items-center justify-center gap-4 text-center ${index > 0 ? "sm:border-r sm:border-white/25" : ""}`}>
              <span className="text-4xl sm:text-5xl">{icon}</span>
              <div>
                <h3 className="font-black sm:text-lg">{title}</h3>
                <p className="mt-1 text-sm text-blue-100">{detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white px-3 py-10 sm:px-5 sm:py-14">
        <div className="mx-auto max-w-7xl">
          <div className="mb-7 text-center sm:mb-9">
            <span className="text-xs font-black text-orange-600 sm:text-sm">طريقة الاستعمال</span>
            <h2 className="mt-2 text-2xl font-black text-[#082b62] sm:text-3xl">كيفاش كيخدم Sla7li AI؟</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {steps.map(([number, title, detail]) => (
              <article key={number} className="rounded-2xl border border-blue-100 bg-[#f6f9fe] p-5 shadow-sm sm:rounded-3xl sm:p-7">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0b4aa0] text-lg font-black text-white">{number}</span>
                <h3 className="mt-4 text-lg font-black text-[#082b62]">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-600">{detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Craftsmen */}
      <section className="mx-auto max-w-7xl px-3 py-10 sm:px-5 sm:py-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-xs font-black text-orange-600 sm:text-sm">شبكة الحرفيين</span>
            <h2 className="mt-2 text-2xl font-black text-[#082b62] sm:text-3xl">صنايعية محترفين ومعتمدين</h2>
            <p className="mt-2 text-sm text-slate-500">تصفح الحرفيين المتاحين في دليل المنصة.</p>
          </div>
          <Button asChild variant="outline" className="rounded-xl border-blue-200 font-bold text-[#082b62]">
            <Link href="/craftsmen">جميع الصنايعية ←</Link>
          </Button>
        </div>

        {craftsmen.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {craftsmen.map((entry) => <CraftsmanCard key={entry.id} entry={entry} />)}
          </div>
        ) : (
          <div className="rounded-2xl border border-blue-100 bg-white p-7 text-center shadow-sm sm:rounded-3xl">
            <div className="text-4xl">🛠️</div>
            <h3 className="mt-3 font-black text-[#082b62]">دليل الصنايعية</h3>
            <p className="mt-2 text-sm text-slate-500">تقدر تتصفح الحرفيين أو تسجل باش تنضم للمنصة.</p>
            <Button asChild className="mt-4 rounded-xl bg-[#0b4aa0]"><Link href="/craftsmen">تصفح الصنايعية</Link></Button>
          </div>
        )}
      </section>

      {/* Join + safety */}
      <section className="px-3 pb-8 sm:px-5 sm:pb-12">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 rounded-3xl bg-gradient-to-l from-[#062b68] to-[#0b4aa0] p-6 text-white sm:flex-row sm:items-center sm:p-9">
          <div>
            <h2 className="text-2xl font-black sm:text-3xl">واش نتا صنايعي؟</h2>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-blue-100">سجّل فـ Sla7li AI وعرّف الزبناء بالخدمات ديالك في مدينتك.</p>
          </div>
          <Button asChild className="h-12 rounded-xl bg-[#f47721] px-6 font-black text-white hover:bg-[#df6412]">
            <Link href="/craftsmen/register">سجّل كصنايعي</Link>
          </Button>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-3 pb-10 sm:px-5 sm:pb-14">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:rounded-3xl sm:p-5">
          <SafetyNote useId="use:6c19e5b5-c0c8-4520-80b7-30898e2baf20" />
        </div>
      </section>
    </main>
  );
}
