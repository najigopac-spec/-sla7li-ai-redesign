
export const dynamic = 'force-dynamic';

import Form from 'next/form';
import { desc, eq } from 'drizzle-orm';
import { requireStaff } from '@/lib/staff-access';
import { openDb } from '@/lib/db';
import { craftsmen } from '@/lib/schema';
import { craftsmanStatus, isOption } from '@/lib/constants';
import { pagination } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/status-badge';
import { ModerateRecord } from '@/components/admin-controls';
import { Pager } from '@/components/pager';

export const metadata = {
  title: 'تسجيلات الصنايعية'
};

export default async function Page({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireStaff('/admin/craftsmen');

  const query = await searchParams;

  const status =
    query.status === 'all'
      ? 'all'
      : isOption(Object.keys(craftsmanStatus), query.status)
        ? query.status as keyof typeof craftsmanStatus
        : 'pending';

  const { page, limit, offset } = pagination(query.page, 15);

  const rows = await (async () => {
    const db = await openDb();

    return db
      .select()
      .from(craftsmen)
      .where(
        status === 'all'
          ? undefined
          : eq(craftsmen.status, status)
      )
      .orderBy(
        desc(craftsmen.createdAt),
        desc(craftsmen.id)
      )
      .limit(limit + 1)
      .offset(offset);
  })().catch(() => null);

  return (
    <section
      className="stack"
      data-design-section="admin_craftsmen"
      data-project-use="use:8be49bab-aea5-4b57-bbe8-83865a6152b9"
    >
      <h1
        className="text-heading-h2"
        data-design-type="heading-h2"
      >
        تسجيلات الصنايعية
      </h1>

      <Form
        action="/admin/craftsmen"
        className="button-row items-end"
        key={status}
      >
        <label className="field">
          حالة التسجيل

          <select
            className="field-control"
            name="status"
            defaultValue={status}
          >
            <option value="all">كل الحالات</option>

            {Object.entries(craftsmanStatus).map(
              ([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              )
            )}
          </select>
        </label>

        <Button
          type="submit"
          className="site-button"
          variant="outline"
        >
          عرض التسجيلات
        </Button>
      </Form>

      {rows === null ? (
        <p className="surface notice-error" role="alert">
          تعذّر عرض التسجيلات دابا.
        </p>
      ) : rows.length ? (
        rows.slice(0, limit).map(row => {
          const selectedSpecialties =
            row.specialties?.length
              ? row.specialties
              : [row.specialty];

          return (
            <article
              className="surface admin-record"
              key={row.id}
            >
              <div>
                <h2
                  className="text-card-title"
                  data-design-type="card-title"
                >
                  <bdi>{row.name}</bdi>
                </h2>

                <StatusBadge
                  status={row.status}
                  label={craftsmanStatus[row.status]}
                  useId="use:31e38dd5-0579-423b-ae2d-9d3f968131a0"
                />
              </div>

              <dl>
                <dt>المدينة</dt>
                <dd>{row.city}</dd>

                <dt>التخصصات والخدمات</dt>
                <dd>
                  <ul className="stack">
                    {selectedSpecialties.map(specialty => (
                      <li key={specialty}>
                        {specialty}
                      </li>
                    ))}
                  </ul>
                </dd>

                <dt>رقم التواصل</dt>
                <dd>
                  <bdi className="numeric" dir="ltr">
                    {row.phone}
                  </bdi>
                </dd>
              </dl>

              {row.bio && (
                <p dir="auto">{row.bio}</p>
              )}

              <div className="field">
                <ModerateRecord
                  id={row.id}
                  kind="craftsman"
                  status="approved"
                  label="اعتماد"
                />

                <ModerateRecord
                  id={row.id}
                  kind="craftsman"
                  status="rejected"
                  label="رفض"
                  outline
                />
              </div>
            </article>
          );
        })
      ) : (
        <p className="surface">
          ما كاين حتى تسجيل فهاد الحالة.
        </p>
      )}

      {rows && (
        <Pager
          path="/admin/craftsmen"
          page={page}
          more={rows.length > limit}
          query={{ status }}
        />
      )}
    </section>
  );
}
