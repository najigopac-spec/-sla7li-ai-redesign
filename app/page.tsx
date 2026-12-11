
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SafetyNote } from "@/components/safety-note";
import { CraftsmanCard } from "@/components/craftsman-card";
import { listCraftsmen } from "@/lib/directory";
import { serviceCatalog } from "@/lib/service-catalog";

const serviceGroups = Object.entries(
  serviceCatalog.reduce<Record<string, string[]>>((groups, service) => {
    const [task, device] = service.split(" — ");

    if (!groups[device]) {
      groups[device] = [];
    }

    groups[device].push(task);
    return groups;
  }, {})
);

const steps = [
  ["01", "وصف لينا العطل", "شرح المشكل بالدارجة أو العربية."],
  ["02", "حلّل المشكل بالذكاء الاصطناعي", "احصل على تشخيص أولي ونصائح السلامة."],
  ["03", "اختار الصنايعي المناسب", "تواصل مع الحرفي المناسب لخدمتك."],
];

export default async function Home() {
  const craftsmen = await listCraftsmen({
    city: "",
    specialty: "",
    offset: 0,
    limit: 4,
  }).catch(() => []);

  return (
    <main
      dir="rtl"
      className="min-w-0 overflow-hidden bg-[#070611] text-white"
    >
      {/* HERO */}
      <section className="relative isolate overflow-hidden px-4 pb-20 pt-16 sm:pb-28 sm:pt-24">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(124,58,237,0.28),transparent_55%),radial-gradient(ellipse_at_90%_70%,rgba(37,99,235,0.16),transparent_45%)]" />

        <div className="pointer-events-none absolute right-[-100px] top-20 -z-10 h-72 w-72 rounded-full bg-purple-600/20 blur-[100px]" />
        <div className="pointer-events-none absolute bottom-0 left-[-100px] -z-10 h-72 w-72 rounded-full bg-blue-600/20 blur-[100px]" />

        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-purple-500/10 px-4 py-2 text-xs font-bold text-purple-200 sm:text-sm">
              <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
              🇲🇦 منصة مغربية مدعومة بالذكاء الاصطناعي
            </div>

            <div className="mb-6 flex justify-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-purple-400/40 bg-gradient-to-br from-purple-500/30 to-blue-500/20 text-4xl shadow-[0_0_55px_rgba(139,92,246,0.3)]">
                🤖
              </div>
            </div>

            <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-6xl lg:text-7xl">
              صلّح مشاكلك
              <span className="mt-2 block bg-gradient-to-l from-purple-300 via-blue-300 to-cyan-300 bg-clip-text text-transparent">
                بذكاء مع Sla7li AI
              </span>
            </h1>

            <p className="mx-auto mt-7 max-w-2xl text-sm leading-8 text-slate-300 sm:text-lg">
              وصف لينا العطل ديالك، وخلي الذكاء الاصطناعي يساعدك تفهم المشكل
              وتلقى الصنايعي المناسب في مدينتك.
            </p>

            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Button
                asChild
                className="h-14 rounded-2xl bg-gradient-to-l from-purple-600 to-blue-600 px-8 text-base font-black text-white shadow-[0_0_30px_rgba(124,58,237,0.3)] hover:from-purple-500 hover:to-blue-500"
              >
                <Link href="/diagnose">🤖 شخّص العطل الآن</Link>
              </Button>

              <Button
                asChild
                variant="outline"
                className="h-14 rounded-2xl border-white/20 bg-white/5 px-8 text-base font-bold text-white hover:bg-white/10 hover:text-white"
              >
                <Link href="/request">🛠️ اطلب إصلاح</Link>
              </Button>
            </div>

            <div className="mt-12 grid grid-cols-3 gap-2 sm:gap-5">
              {[
                ["🇲🇦", "منصة مغربية"],
                ["🤖", "تشخيص ذكي"],
                ["🧑‍🔧", "صنايعية"],
              ].map(([icon, label]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 backdrop-blur-xl sm:p-5"
                >
                  <div className="text-2xl sm:text-3xl">{icon}</div>
                  <p className="mt-2 text-[11px] font-bold text-slate-300 sm:text-sm">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* AI FEATURE */}
      <section className="px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-5xl">
          <div className="relative overflow-hidden rounded-[2rem] border border-purple-400/20 bg-gradient-to-br from-[#17102d] via-[#11152c] to-[#091b32] p-6 shadow-[0_20px_80px_rgba(0,0,0,0.3)] sm:p-10">
            <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-purple-600/20 blur-[80px]" />

            <div className="relative flex flex-col items-center gap-7 sm:flex-row">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl border border-purple-300/30 bg-purple-500/10 text-5xl shadow-[0_0_40px_rgba(139,92,246,0.2)]">
                🧠
              </div>

              <div className="text-center sm:text-right">
                <p className="text-xs font-black text-purple-300">
                  SLA7LI AI TECHNOLOGY
                </p>
                <h2 className="mt-2 text-2xl font-black sm:text-3xl">
                  الذكاء الاصطناعي في خدمتك
                </h2>
                <p className="mt-3 text-sm leading-7 text-slate-300">
                  تحليل أولي للأعطال، أسباب محتملة، واقتراحات تساعدك قبل
                  التواصل مع الصنايعي.
                </p>
                <Link
                  href="/diagnose"
                  className="mt-5 inline-flex font-bold text-purple-300 hover:text-cyan-300"
                >
                  جرب التشخيص الذكي ←
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ALL 1000 SERVICES */}
      <section id="services" className="px-4 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-9 text-center">
            <p className="text-sm font-black text-purple-300">
              كاتالوغ الخدمات
            </p>

            <h2 className="mt-3 text-3xl font-black sm:text-4xl">
              شنو محتاج تصلّح اليوم؟
            </h2>

            <p className="mt-3 text-sm text-slate-400">
              اختار الجهاز ديالك، ومن بعد اختار نوع الإصلاح المناسب.
            </p>

            <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-3">
              <span className="rounded-full border border-purple-400/30 bg-purple-500/10 px-5 py-2 text-sm font-bold text-purple-200">
                {serviceCatalog.length} خدمة
              </span>
              <span className="rounded-full border border-cyan-400/20 bg-cyan-500/10 px-5 py-2 text-sm font-bold text-cyan-200">
                {serviceGroups.length} نوع جهاز
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {serviceGroups.map(([device, tasks], index) => (
              <details
                key={device}
                className="group overflow-hidden rounded-2xl border border-purple-400/20 bg-[#111126]/80 shadow-[0_5px_25px_rgba(0,0,0,0.15)]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 transition hover:bg-purple-500/10 sm:p-5">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-purple-400/20 bg-purple-500/15 text-xl">
                      🛠️
                    </span>

                    <div className="min-w-0">
                      <h3 className="font-black text-white">
                        {device}
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        {tasks.length} نوع إصلاح متاح
                      </p>
                    </div>
                  </div>

                  <span className="flex shrink-0 items-center gap-2 text-sm text-purple-300">
                    <span className="hidden sm:inline">شوف الإصلاحات</span>
                    <span className="text-xl transition-transform group-open:rotate-180">
                      ⌄
                    </span>
                  </span>
                </summary>

                <div className="grid grid-cols-1 gap-2 border-t border-white/10 p-3 sm:grid-cols-2 lg:grid-cols-3">
                  {tasks.map((task) => {
                    const selectedService = `${task} — ${device}`;

                    return (
                      <Link
                        key={selectedService}
                        href={`/request?service=${encodeURIComponent(selectedService)}`}
                        className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm text-slate-200 transition hover:border-purple-400/50 hover:bg-purple-500/10 hover:text-white"
                      >
                        <span>
                          <span className="ml-2 text-cyan-300">✦</span>
                          {task}
                        </span>
                        <span className="shrink-0 text-purple-300">←</span>
                      </Link>
                    );
                  })}
                </div>
              </details>
            ))}
          </div>

          <p className="mt-6 text-center text-xs leading-6 text-slate-500">
            كاتالوغ الخدمات كيتكوّن من أنواع الأجهزة وعمليات الإصلاح المسجلة فالمنصة.
          </p>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y border-white/5 bg-[#0c0a19] px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 text-center">
            <p className="text-sm font-black text-blue-300">
              طريقة الاستعمال
            </p>
            <h2 className="mt-3 text-3xl font-black sm:text-4xl">
              ثلاث خطوات بسيطة
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {steps.map(([number, title, detail]) => (
              <article
                key={number}
                className="rounded-3xl border border-white/10 bg-white/[0.035] p-6 transition hover:border-blue-400/40"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 text-lg font-black shadow-lg shadow-purple-900/30">
                  {number}
                </span>
                <h3 className="mt-5 text-lg font-black">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-400">
                  {detail}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CRAFTSMEN */}
      <section className="px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-black text-purple-300">
                شبكة الحرفيين
              </p>
              <h2 className="mt-3 text-2xl font-black sm:text-3xl">
                الصنايعية في خدمتك
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                تصفح الحرفيين المسجلين في المنصة.
              </p>
            </div>

            <Button
              asChild
              variant="outline"
              className="rounded-xl border-purple-400/30 bg-purple-500/10 font-bold text-white hover:bg-purple-500/20 hover:text-white"
            >
              <Link href="/craftsmen">جميع الصنايعية ←</Link>
            </Button>
          </div>

          {craftsmen.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {craftsmen.map((entry) => (
                <CraftsmanCard key={entry.id} entry={entry} />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-8 text-center">
              <div className="text-4xl">🛠️</div>
              <h3 className="mt-4 font-black">دليل الصنايعية</h3>
              <p className="mt-2 text-sm text-slate-400">
                تصفح الحرفيين أو سجل للانضمام إلى المنصة.
              </p>
              <Button
                asChild
                className="mt-5 rounded-xl bg-purple-600 font-bold hover:bg-purple-500"
              >
                <Link href="/craftsmen">تصفح الصنايعية</Link>
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* CRAFTSMAN JOIN */}
      <section className="px-4 pb-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 rounded-[2rem] border border-purple-400/20 bg-gradient-to-l from-[#241047] via-[#151433] to-[#10213b] p-7 text-center sm:flex-row sm:text-right sm:p-10">
          <div>
            <p className="text-sm font-bold text-purple-300">
              انضم إلى شبكتنا
            </p>
            <h2 className="mt-2 text-2xl font-black sm:text-3xl">
              واش نتا صنايعي؟
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              سجل في Sla7li AI وعرّف الزبناء بالخدمات ديالك.
            </p>
          </div>

          <Button
            asChild
            className="h-12 shrink-0 rounded-xl bg-gradient-to-l from-purple-600 to-blue-600 px-7 font-black text-white hover:opacity-90"
          >
            <Link href="/craftsmen/register">سجّل كصنايعي</Link>
          </Button>
        </div>
      </section>

      {/* SAFETY */}
      <section className="mx-auto max-w-7xl px-4 pb-16">
        <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] p-5">
          <SafetyNote useId="use:6c19e5b5-c0c8-4520-80b7-30898e2baf20" />
        </div>
      </section>
    </main>
  );
}
