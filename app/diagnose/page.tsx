
import { DiagnoseForm } from '@/components/diagnose-form';
import { PreviewOnly } from '@/components/preview-only';
import { diagnosisStatus } from '@/lib/diagnosis/adapter';
import { modes } from '@/lib/diagnosis/types';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'شخّص العطل | Sla7li AI',
  description:
    'شخّص أعطال الأجهزة بالذكاء الاصطناعي مع نصائح السلامة.'
};

export default function Page() {
  const { mode, message } = diagnosisStatus();

  return (
    <main
      className="relative min-h-screen overflow-hidden bg-[#070714] px-4 py-12 text-white sm:py-16"
      data-design-section="diagnose"
    >
      <div className="pointer-events-none absolute -top-32 right-[-100px] h-80 w-80 rounded-full bg-purple-600/20 blur-[100px]" />
      <div className="pointer-events-none absolute bottom-0 left-[-100px] h-80 w-80 rounded-full bg-blue-600/20 blur-[100px]" />

      <div className="relative mx-auto w-full max-w-4xl">
        <div className="mb-8 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-purple-500/10 px-5 py-2 text-sm text-purple-200">
            <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
            Sla7li AI · الذكاء الاصطناعي
          </div>

          <h1
            className="mb-4 text-4xl font-black leading-tight sm:text-6xl"
            data-design-type="display-h1"
          >
            شخّص العطل
            <span className="block bg-gradient-to-l from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              بطريقة ذكية
            </span>
          </h1>

          <p className="mx-auto max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
            وصف لينا المشكل ديال الجهاز، ويمكن ليك تزيد صورة،
            وغادي نعاونوك تعرف الأسباب المحتملة والخطوات المناسبة.
          </p>
        </div>

        <section className="rounded-3xl border border-purple-400/20 bg-[#111126]/90 p-4 shadow-[0_0_60px_rgba(124,58,237,0.12)] backdrop-blur-xl sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-purple-600/30 to-cyan-500/20 text-2xl">
              ✨
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">
                مساعد التشخيص الذكي
              </h2>
              <p className="text-sm text-slate-400">
                وصف المشكل باش نبدأو التشخيص
              </p>
            </div>
          </div>

          <DiagnoseForm
            endpoint={`${process.env.PREVIEW_BASE_PATH ?? ''}/api/diagnose`}
            initialMode={mode}
            initialMessage={message}
            demoNotice={
              <PreviewOnly>{modes.demo}</PreviewOnly>
            }
          />
        </section>

        <div className="mt-6 rounded-2xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm leading-7 text-amber-100/90">
          <strong className="text-amber-300">تنبيه السلامة:</strong>
          {' '}
          نتائج الذكاء الاصطناعي غير مؤكدة 100% وهي غير مساعدة أولية.
          ما تحلّش الأجهزة الخطيرة أو الكهربائية إلا عندك الخبرة،
          واستعن بتقني مختص عند الضرورة.
        </div>
      </div>
    </main>
  );
}
