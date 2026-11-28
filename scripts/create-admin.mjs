import { randomBytes, scryptSync } from 'node:crypto';
import pg from 'pg';

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const connectionString = process.env.DATABASE_URL;

if (!connectionString) throw new Error('DATABASE_URL is required.');
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Set a valid ADMIN_EMAIL.');
if (!password || password.length < 12 || password.length > 256) throw new Error('ADMIN_PASSWORD must be 12–256 characters.');

const salt = randomBytes(16).toString('hex');
const hash = scryptSync(password, salt, 64).toString('hex');
const client = new pg.Client({ connectionString, connectionTimeoutMillis: 8000 });

try {
  await client.connect();
  await client.query('BEGIN');
  await client.query(`CREATE TABLE IF NOT EXISTS staff_user (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email text NOT NULL UNIQUE,
    password_hash text NOT NULL,
    role text
  )`);
  await client.query(
    `INSERT INTO staff_user (email, password_hash, role)
     VALUES ($1, $2, 'admin')
     ON CONFLICT (email) DO UPDATE
       SET password_hash = EXCLUDED.password_hash, role = 'admin'`,
    [email, `${salt}:${hash}`],
  );
  await client.query('COMMIT');
  console.log(`Admin account is ready for ${email}.`);
} catch (error) {
  await client.query('ROLLBACK').catch(() => {});
  throw error;
} finally {
  await client.end().catch(() => {});
}
