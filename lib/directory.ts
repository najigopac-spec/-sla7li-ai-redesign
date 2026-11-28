
import { and, desc, eq, sql, or, arrayContains } from 'drizzle-orm';
import { openDb } from '@/lib/db';
import { craftsmen, reviews } from '@/lib/schema';

const fields = {
  id: craftsmen.id,
  name: craftsmen.name,
  city: craftsmen.city,
  specialty: craftsmen.specialty,
  specialties: craftsmen.specialties,
  phone: craftsmen.phone,
  bio: craftsmen.bio
};

export const directoryVisibility = () =>
  eq(craftsmen.status, 'approved');

export const reviewVisibility = () =>
  eq(reviews.status, 'published');

function base(db: Awaited<ReturnType<typeof openDb>>) {
  const aggregate = db
    .select({
      average: sql<number>`avg(${reviews.rating})`
        .mapWith(Number)
        .as('average'),
      count: sql<number>`count(*)`
        .mapWith(Number)
        .as('count')
    })
    .from(reviews)
    .where(
      and(
        eq(reviews.craftsmanId, craftsmen.id),
        reviewVisibility()
      )
    )
    .as('rating_summary');

  return db
    .select({
      ...fields,
      average: aggregate.average,
      count: aggregate.count
    })
    .from(craftsmen)
    .leftJoinLateral(aggregate, sql`true`);
}

export async function listCraftsmen({
  city,
  specialty,
  offset,
  limit
}: {
  city: string;
  specialty: string;
  offset: number;
  limit: number;
}) {
  const db = await openDb();

  return base(db)
    .where(
      and(
        directoryVisibility(),
        city ? eq(craftsmen.city, city) : undefined,
        specialty
          ? or(
              arrayContains(craftsmen.specialties, [specialty]),
              eq(craftsmen.specialty, specialty)
            )
          : undefined
      )
    )
    .orderBy(
      desc(craftsmen.createdAt),
      desc(craftsmen.id)
    )
    .limit(limit)
    .offset(offset);
}

export async function findCraftsman(
  db: Awaited<ReturnType<typeof openDb>>,
  id: string
) {
  const [row] = await base(db)
    .where(
      and(
        directoryVisibility(),
        eq(craftsmen.id, id)
      )
    )
    .limit(1);

  return row;
}

export type DirectoryEntry =
  Awaited<ReturnType<typeof listCraftsmen>>[number];
