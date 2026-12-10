
export const dynamic = 'force-dynamic';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CraftsmenFilters } from '@/components/craftsmen-filters';
import { CraftsmanCard } from '@/components/craftsman-card';
import { Pager } from '@/components/pager';
import {
  cities,
  specialties,
  craftsmenEmpty,
  isOption
} from '@/lib/constants';
import { listCraftsmen } from '@/lib/directory';
import { pagination } from '@/lib/format';

export const metadata = {
  title: 'الصنايعية | Sla7li AI',
  description: 'دليل الصنايعية حسب المدينة والتخصص في المغرب.'
};

export default async function Page({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;

  const city = isOption(cities, query.city) ? query.city : '';
  const specialty = isOption(specialties, query.specialty)
    ? query.specialty
    : '';

  const { page, limit, offset } = pagination(query.page, 24);

  const rows = await listCraftsmen({
    city,
    specialty,
    limit: limit + 1,
    offset
  }).catch(() => null);

  return (
    <main
      className="relative min-h-screen overflow-hidden bg-[#070714] px-4 py-12 text-white sm:py-16"
      data-design-section="directory"
    >
      <div className="pointer-events-none absolute -top-32 right-[-100px] h-80 w-80 rounded-full bg-purple-600/20 blur-[100px]" />
      <div className="pointer-events-none absolute bottom-0 left-[-100px] h-80 w-80 rounded-full bg-blue-600/20 blur-[100px]" />

      <div className="relative mx-auto max-w-7xl space-y-8">
        <header className="text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-purple-500/10 px-5 py-2 text-sm text-purple-200">
            <span className="h-2 w-2 rounded-full bg-cyan-400" />
            شبكة الصنايعية في المغرب
          </div>

          <h1
            className="mb-4 text-4xl font-black sm:text-6xl"
            data-design-type="display-h1"
            data-project-use="use:130fcd3e-87b5-4dc4-be9e-bf482e481940"
          >
            لقى الصنايعي المناسب
            <span className="mt-2 block bg-gradient-to-l from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              لاحتياجاتك
            </span>
          </h1>

          <p className="mx-auto max-w-2xl leading-8 text-slate-300">
            قلّب على الحرفي حسب المدينة والتخصص، وتواصل معاه
            باش تصلّح الجهاز ديالك.
          </p>
        </header>

        <section className="rounded-3xl border border-purple-400/20 bg-[#111126]/90 p-4 shadow-[0_0_50px_rgba(124,58,237,0.10)] backdrop-blur-xl sm:p-6">
          <div className="mb-4">
            <h2 className="text-xl font-bold text-white">
              البحث على الصنايعية
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              اختار المدينة والتخصص ديالك
            </p>
          </div>

          <CraftsmenFilters
            key={`${city}/${specialty}`}
            city={city}
            specialty={specialty}
          />
        </section>

        {rows === null ? (
          <div
            className="rounded-2xl border border-red-400/30 bg-red-500/10 p-5 text-red-200"
            role="alert"
          >
            تعذّر فتح الدليل دابا. المرجو المحاولة من جديد.
          </div>
        ) : (
          <>
            {!rows.length ? (
              <div
                className="rounded-3xl border border-purple-400/20 bg-[#111126]/90 p-8 text-center"
                data-project-use="use:6b09e021-35fd-471c-a452-fae4ce71bf27"
              >
                <div className="mb-4 text-4xl">🔎</div>
                <h2 className="mb-3 text-xl font-bold">
                  ما لقيناش صنايعي بهاد الاختيارات
                </h2>
                <p
                  className="mb-6 text-slate-400"
                  data-project-use="use:db6275ee-a8bd-4d41-9ef9-f6ddeb9a2ef5"
                >
                  {craftsmenEmpty}
                </p>
                <Button asChild variant="outline" className="site-button">
                  <Link href="/craftsmen/register">
                    سجّل كصنايعي
                  </Link>
                </Button>
              </div>
            ) : (
              <section>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">
                    الصنايعية المتاحين
                  </h2>
                  <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-200">
                    {rows.slice(0, limit).length} نتيجة
                  </span>
                </div>

                <div
                  className="directory-grid"
                  data-few={rows.length <= 2}
                >
                  {rows.slice(0, limit).map((entry) => (
                    <CraftsmanCard
                      key={entry.id}
                      entry={entry}
                    />
                  ))}
                </div>
              </section>
            )}

            <Pager
              path="/craftsmen"
              page={page}
              more={rows.length > limit}
              query={{ city, specialty }}
            />
          </>
        )}

        <section className="rounded-3xl border border-purple-400/20 bg-gradient-to-l from-purple-600/20 via-[#111126] to-blue-600/10 p-6 text-center sm:p-8">
          <h2 className="mb-3 text-2xl font-black">
            واش نتا صنايعي؟
          </h2>
          <p className="mb-5 text-slate-300">
            سجّل فـ Sla7li AI باش توصل لطلبات الإصلاح من الزبناء.
          </p>
          <Button asChild className="site-button">
            <Link href="/craftsmen/register">
              سجّل كصنايعي
            </Link>
          </Button>
        </section>
      </div>
    </main>
  );
}
