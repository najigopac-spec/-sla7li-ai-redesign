
import { Phone, Star } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatNumber } from '@/lib/format';
import type { DirectoryEntry } from '@/lib/directory';

export function RatingSummary({
  average,
  count
}: {
  average: number | null;
  count: number | null;
}) {
  if (!count || average === null) return null;

  return (
    <p className="flex items-center gap-unit">
      <Star aria-hidden="true" className="star" />

      <span>
        المعدّل{' '}
        <bdi dir="ltr" className="numeric">
          {formatNumber(average, {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1
          })}
        </bdi>
        {' · '}
        عدد التقييمات{' '}
        <bdi dir="ltr" className="numeric">
          {formatNumber(count)}
        </bdi>
      </span>
    </p>
  );
}

export function CallButton({ phone }: { phone: string }) {
  return (
    <Button asChild className="site-button">
      <a href={`tel:${phone}`}>
        <Phone aria-hidden="true" />
        اتصل
      </a>
    </Button>
  );
}

export function CraftsmanCard({
  entry
}: {
  entry: DirectoryEntry;
}) {
  const selectedSpecialties =
    entry.specialties?.length
      ? entry.specialties
      : [entry.specialty];

  return (
    <Card className="surface stack">
      <div>
        <h2
          className="text-card-title"
          data-design-type="card-title"
        >
          <bdi>{entry.name}</bdi>
        </h2>

        <p className="subtle">
          {entry.city}
        </p>

        <div className="stack">
          <p className="text-small subtle">
            التخصصات:
          </p>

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
          {entry.phone}
        </bdi>

        <RatingSummary
          average={entry.average}
          count={entry.count}
        />
      </div>

      <div className="button-row">
        <CallButton phone={entry.phone} />

        <Button
          asChild
          variant="outline"
          className="site-button"
        >
          <Link href={`/craftsmen/${entry.id}`}>
            شوف الصفحة
          </Link>
        </Button>
      </div>
    </Card>
  );
}
