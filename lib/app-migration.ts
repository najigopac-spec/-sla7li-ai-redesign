
import type { Pool } from 'pg';

export const APP_MIGRATION_SQL = `
CREATE TABLE IF NOT EXISTS repair_request (
  id serial PRIMARY KEY,
  name text NOT NULL,
  phone text NOT NULL,
  city text NOT NULL,
  device text NOT NULL,
  description text NOT NULL,
  status text NOT NULL DEFAULT 'new'
    CONSTRAINT repair_status_check
    CHECK (status IN ('new','in_progress','closed')),
  submission_token uuid NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS craftsman (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  city text NOT NULL,
  specialty text NOT NULL,
  phone text NOT NULL,
  bio text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending'
    CONSTRAINT craftsman_status_check
    CHECK (status IN ('pending','approved','rejected')),
  submission_token uuid NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE craftsman
ADD COLUMN IF NOT EXISTS specialties text[] NOT NULL DEFAULT '{}';

UPDATE craftsman
SET specialties = ARRAY[specialty]
WHERE cardinality(specialties) = 0
  AND specialty IS NOT NULL
  AND specialty <> '';

CREATE INDEX IF NOT EXISTS craftsman_specialties_idx
ON craftsman USING GIN (specialties);

CREATE UNIQUE INDEX IF NOT EXISTS craftsman_active_phone_idx
ON craftsman(phone)
WHERE status IN ('pending','approved');

CREATE INDEX IF NOT EXISTS craftsman_directory_idx
ON craftsman(status, city, specialty, created_at);

CREATE TABLE IF NOT EXISTS review (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  craftsman_id uuid NOT NULL REFERENCES craftsman(id),
  author_name text NOT NULL,
  rating integer NOT NULL
    CONSTRAINT review_rating_check CHECK (rating BETWEEN 1 AND 5),
  comment text NOT NULL,
  status text NOT NULL DEFAULT 'pending'
    CONSTRAINT review_status_check
    CHECK (status IN ('pending','published','hidden')),
  submission_token uuid NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS review_profile_idx
ON review(craftsman_id,status,created_at);

CREATE TABLE IF NOT EXISTS staff_user (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  role text
);

CREATE TABLE IF NOT EXISTS staff_session (
  token_hash text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES staff_user(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS staff_session_expiry_idx
ON staff_session(expires_at);
`;

let initialization: Promise<void> | undefined;

export function ensureAppTables(pool: Pool) {
  return initialization ??= (async () => {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');
      await client.query('SELECT pg_advisory_xact_lock(684730193)');
      await client.query(APP_MIGRATION_SQL);
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK').catch(() => {});
      throw error;
    } finally {
      client.release();
    }
  })().catch(err => {
    initialization = undefined;
    throw err;
  });
}
