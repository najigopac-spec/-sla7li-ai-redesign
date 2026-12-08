
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { and, eq, gt } from 'drizzle-orm';
import { createHash } from 'node:crypto';

import { openDb } from './db';
import { staffSessions, staffUsers } from './schema';
import { authSessionCookieName } from './auth-cookie-policy';

export const STAFF_ROLE = 'admin';
export const STAFF_ACTOR = 'مشرف المنصّة';

export const staffRoutes = [
  '/admin',
  '/admin/service-orders',
  '/admin/craftsmen',
  '/admin/reviews',
] as const;

export function safeStaffDestination(value: unknown) {
  return staffRoutes.find((route) => route === value) ?? '/admin';
}

export const sessionDigest = (token: string) =>
  createHash('sha256').update(token).digest('hex');

export const staffIdentity = cache(async () => {
  const token = (await cookies()).get(authSessionCookieName)?.value;

  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) {
    return null;
  }

  const db = await openDb();

  const [member] = await db
    .select({
      id: staffUsers.id,
      email: staffUsers.email,
      role: staffUsers.role,
    })
    .from(staffSessions)
    .innerJoin(
      staffUsers,
      eq(staffSessions.userId, staffUsers.id)
    )
    .where(
      and(
        eq(staffSessions.tokenHash, sessionDigest(token)),
        gt(staffSessions.expiresAt, new Date())
      )
    )
    .limit(1);

  return member ?? null;
});

export async function requireStaff(destination: string) {
  const identity = await staffIdentity();

  if (identity?.role !== STAFF_ROLE) {
    redirect(
      encodeURI(`/login?next=${safeStaffDestination(destination)}`)
        .replace(/%25(?=[0-9a-f]{2})/gi, '%')
    );
  }

  return identity;
}
