
export const dynamic = 'force-dynamic';

import { cache } from 'react';
import { notFound } from 'next/navigation';
import { and, desc, eq } from 'drizzle-orm';
import { Star } from 'lucide-react';
import { openDb } from '@/lib/db';
import {
  findCraftsman,
  reviewVisibility
} from '@/lib/directory';
import { reviews } from '@/lib/schema';
import { isUuid } from '@/lib/validation/submissions';
import { formatNumber, pagination } from '@/lib/format';
import {
  CallButton,
  RatingSummary
} from '@/components/craftsman-card';
import { ReviewForm } from '@/components/review-form';
import { ServiceOrderForm } from '@/components/service-order-form';
import { Pager } from '@/components/pager';

const readProfile = cache(async (id: string) => {
  if (!isUuid(id)) return { profile: null };

  try {
    const db = await openDb();

    return {
      profile: await findCraftsman(db, id) ?? null,
      db
    };
  } catch {
    return { error: true as const };
  }
});

export async function generateMetadata({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { profile } = await readProfile(id);

  const selectedSpecialties = profile?.specialties?.length
    ? profile.specialties
    : profile
      ? [profile.specialty]
      : [];

  return profile
    ? {
        title: profile.name,
        description: `${selectedSpecialties.join('، ')} · ${profile.city}`
      }
    : {
        title: 'صفحة الصنايعي',
        robots: { index: false }
      };
}

export default async function Page({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const read = await readProfile(id);

  if (read.error) {
    return (
      <main className="site-container site-page">
        <p className="surface notice-error" role="alert">
          تعذّر فتح صفحة الصنايعي دابا.
        </p>
      </main>
    );
  }

  if (!read.profile || !read.db) notFound();

  const { profile, db } = read;

  const selectedSpecialties = profile.specialties?.length
    ? profile.specialties
    : [profile.specialty];

  const { page, limit, offset } = pagination(
    (await searchParams).page
  );

  const list = await db
    .select({
      id: reviews.id,
      author: reviews.authorName,
      rating: reviews.rating,
      comment: reviews.comment
    })
    .from(reviews)
    .where(
      and(
        eq(reviews.craftsmanId, id),
        reviewVisibility()
      )
    )
    .orderBy(
      desc(reviews.createdAt),
      desc(reviews.id)
    )
    .limit(limit + 1)
    .offset(offset)
    .catch(() => null);

  return (
    <main
      className="site-container site-page stack prose-page"
      data-design-section="craftsman_profile"
    >
      <section className="surface profile-header stack">
        <div>
          <h1
            className="text-display-h1"
            data-design-type="display-h1"
          >
            <bdi>{profile.name}</bdi>
          </h1>

          <p className="subtle">
            {profile.city}
          </p>

          <div className="stack">
            <h2 className="text-card-title">
              التخصصات والخدمات
            </h2>

            <ul className="stack">
              {selectedSpecialties.map(specialty => (
                <li key={specialty}>
                  {specialty}
                </li>
              ))}
            </ul>
          </div>

          <bdi
            dir="ltr"
            className="text-numeric-ltr numeric"
            data-design-type="numeric-ltr"
          >
            {profile.phone}
          </bdi>

          <RatingSummary
            average={profile.average}
            count={profile.count}
          />
        </div>

        <CallButton phone={profile.phone} />

        {profile.bio && (
          <p dir="auto">{profile.bio}</p>
        )}
      </section>

      <ServiceOrderForm
        craftsmanId={id}
        defaultCity={profile.city}
      />

      <section className="stack">
        <h2
          className="text-heading-h2"
          data-design-type="heading-h2"
        >
          تقييمات الزبناء
        </h2>

        {list === null ? (
          <p role="alert">
            تعذّر عرض التقييمات دابا.
          </p>
        ) : list.length ? (
          list.slice(0, limit).map(r => (
            <article
              className="surface field"
              key={r.id}
            >
              <h3
                className="text-card-title"
                data-design-type="card-title"
              >
                <bdi>{r.author}</bdi>
              </h3>

              <p className="flex items-center gap-unit">
                <Star aria-hidden="true" className="star" />
                {formatNumber(r.rating)} من {formatNumber(5)}
              </p>

              <p dir="auto">{r.comment}</p>
            </article>
          ))
        ) : (
          <p className="surface">
            مازال ما كاين حتى تقييم
          </p>
        )}

        {list && (
          <Pager
            path={`/craftsmen/${id}`}
            page={page}
            more={list.length > limit}
          />
        )}
      </section>

      <ReviewForm id={id} />
    </main>
  );
}
