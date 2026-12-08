
'use client';

import { useActionState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { updateAdminRecord } from '@/actions/admin';
import { signOutStaff } from '@/actions/staff-auth';
import { repairStatus } from '@/lib/constants';

const tabs = [
  ['/admin', 'الطلبات'],
  ['/admin/service-orders', 'طلبات الخدمات'],
  ['/admin/craftsmen', 'الصنايعية'],
  ['/admin/reviews', 'التقييمات'],
];

export function AdminNavigation() {
  const path = usePathname();

  return (
    <div className="button-row justify-between">
      <nav className="admin-nav" aria-label="أقسام الإدارة">
        {tabs.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            aria-current={path === href ? 'page' : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>

      <form action={signOutStaff}>
        <Button
          type="submit"
          variant="outline"
          className="site-button"
        >
          تسجيل الخروج
        </Button>
      </form>
    </div>
  );
}

type Kind = 'repair' | 'craftsman' | 'review';

export function RepairStatusForm({
  id,
  status,
}: {
  id: number;
  status: keyof typeof repairStatus;
}) {
  const [state, action, pending] = useActionState(
    updateAdminRecord,
    {}
  );

  return (
    <form action={action} className="field">
      <input type="hidden" name="kind" value="repair" />
      <input type="hidden" name="id" value={id} />

      <select
        className="field-control"
        aria-label="حالة طلب الإصلاح"
        name="status"
        key={status}
        defaultValue={status}
      >
        {Object.entries(repairStatus).map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </select>

      <Button
        type="submit"
        className="site-button"
        disabled={pending}
      >
        {pending ? 'جارٍ الحفظ…' : 'حفظ الحالة'}
      </Button>

      {state.error ? (
        <p role="alert" className="text-small text-destructive">
          {state.error}
        </p>
      ) : state.message ? (
        <p role="status" className="text-small">
          حُفظت الحالة: {state.message}
        </p>
      ) : null}
    </form>
  );
}

export function ModerateRecord({
  id,
  kind,
  status,
  label,
  outline = false,
}: {
  id: string;
  kind: Exclude<Kind, 'repair'>;
  status: string;
  label: string;
  outline?: boolean;
}) {
  const [state, action, pending] = useActionState(
    updateAdminRecord,
    {}
  );

  return (
    <form action={action} className="field">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />

      <Button
        type="submit"
        variant={outline ? 'outline' : 'default'}
        className={`site-button ${
          outline && kind === 'craftsman' ? 'admin-reject' : ''
        }`}
        disabled={pending}
      >
        {pending ? 'جارٍ الحفظ…' : label}
      </Button>

      {state.error ? (
        <p role="alert" className="text-small text-destructive">
          {state.error}
        </p>
      ) : state.message ? (
        <p role="status" className="text-small">
          حُفظت الحالة: {state.message}
        </p>
      ) : null}
    </form>
  );
}
