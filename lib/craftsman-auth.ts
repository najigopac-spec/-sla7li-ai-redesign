import { randomBytes, scrypt as scryptCallback, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { sql } from 'drizzle-orm';
import { openDb } from '@/lib/db';

const scrypt = promisify(scryptCallback);

let migration: Promise<void> | undefined;

export async function ensureCraftsmanAuthTables() {
  if (migration) return migration;

  migration = (async () => {
    const db = await openDb();

    await db.execute(sql`
      ALTER TABLE craftsman
      ADD COLUMN IF NOT EXISTS password_hash text
    `);

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS craftsman_session (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        craftsman_id uuid NOT NULL
          REFERENCES craftsman(id) ON DELETE CASCADE,
        token_hash text NOT NULL UNIQUE,
        expires_at timestamptz NOT NULL,
        revoked_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);

    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS craftsman_session_expiry_idx
      ON craftsman_session(expires_at)
    `);
  })().catch(error => {
    migration = undefined;
    throw error;
  });

  return migration;
}

export async function hashCraftsmanPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const derived = await scrypt(password, salt, 64) as Buffer;

  return `scrypt$${salt}$${derived.toString('hex')}`;
}

export async function verifyCraftsmanPassword(
  password: string,
  stored: string
) {
  const parts = stored.split('$');

  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;

  const [, salt, hash] = parts;

  if (!/^[a-f0-9]{32}$/.test(salt) || !/^[a-f0-9]{128}$/.test(hash)) {
    return false;
  }

  const derived = await scrypt(password, salt, 64) as Buffer;
  const expected = Buffer.from(hash, 'hex');

  return timingSafeEqual(derived, expected);
}

export function createCraftsmanSessionToken() {
  const token = randomBytes(32).toString('base64url');
  const tokenHash = createHash('sha256').update(token).digest('hex');

  return { token, tokenHash };
}

export function hashCraftsmanSessionToken(token: string) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return null;

  return createHash('sha256').update(token).digest('hex');
}
