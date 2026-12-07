
import { cookies } from 'next/headers';
import { sql } from 'drizzle-orm';

import { openDb } from '@/lib/db';
import {
  ensureCraftsmanAuthTables,
  hashCraftsmanSessionToken,
} from '@/lib/craftsman-auth';

const COOKIE_NAME = 'sla7li_craftsman_session';

export async function getAuthenticatedCraftsman() {
  await ensureCraftsmanAuthTables();

  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) return null;

  const tokenHash = hashCraftsmanSessionToken(token);

  if (!tokenHash) return null;

  const db = await openDb();

  const result = await db.execute<{
    id: string;
    name: string;
    status: string;
  }>(sql`
    SELECT
      c.id,
      c.name,
      c.status
    FROM craftsman_session s
    INNER JOIN craftsman c
      ON c.id = s.craftsman_id
    WHERE
      s.token_hash = ${tokenHash}
      AND s.expires_at > now()
      AND s.revoked_at IS NULL
      AND c.status = 'approved'
    LIMIT 1
  `);

  return result.rows[0] ?? null;
}
