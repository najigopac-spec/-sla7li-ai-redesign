
import { sql } from 'drizzle-orm';
import { openDb } from '@/lib/db';

/** One state machine for email/SMS/push. The application supplies durable storage and delivery. */
export type NotificationStatus = "pending" | "sent" | "failed";

export interface NotificationStore {
  claim(eventKey: string): Promise<string | null>;
  finish(eventKey: string, attempt: string, status: NotificationStatus): Promise<void>;
}

export type NotificationResult =
  | { status: "sent" | "skipped" }
  | { status: "failed"; error: unknown };

export async function sendNotification(
  store: NotificationStore,
  eventKey: string,
  deliver: (idempotencyKey: string) => Promise<void>,
): Promise<NotificationResult> {
  const attempt = await store.claim(eventKey);

  if (attempt === null) return { status: "skipped" };

  try {
    await deliver(eventKey);
  } catch (error) {
    await store.finish(eventKey, attempt, "failed");
    return { status: "failed", error };
  }

  await store.finish(eventKey, attempt, "sent");
  return { status: "sent" };
}

export const NOTIFICATION_TABLE_SQL = `CREATE TABLE IF NOT EXISTS notification_deliveries (
  event_key text PRIMARY KEY,
  status text NOT NULL CHECK (status IN ('pending', 'sent', 'failed')),
  attempt text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
)`;

export function postgresNotificationStore(
  query: (
    sql: string,
    values: string[]
  ) => Promise<{ rows: Record<string, unknown>[] }>
): NotificationStore {
  return {
    async claim(eventKey) {
      const attempt = crypto.randomUUID();

      const result = await query(
        `INSERT INTO notification_deliveries (event_key,status,attempt)
         VALUES ($1,'pending',$2)
         ON CONFLICT (event_key) DO UPDATE
         SET status='pending', attempt=EXCLUDED.attempt, updated_at=now()
         WHERE notification_deliveries.status='failed'
         RETURNING attempt`,
        [eventKey, attempt]
      );

      return result.rows.length ? attempt : null;
    },

    async finish(eventKey, attempt, status) {
      await query(
        `UPDATE notification_deliveries
         SET status=$3, updated_at=now()
         WHERE event_key=$1 AND attempt=$2 AND status='pending'`,
        [eventKey, attempt, status]
      );
    },
  };
}

/**
 * تهيئة جدول إشعارات الصنايعية.
 */
let notificationMigration: Promise<void> | undefined;

export async function ensureCraftsmanNotificationTable() {
  if (notificationMigration) return notificationMigration;

  notificationMigration = (async () => {
    const db = await openDb();

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS craftsman_notification (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        craftsman_id uuid NOT NULL
          REFERENCES craftsman(id) ON DELETE CASCADE,
        service_order_id uuid NOT NULL
          REFERENCES service_orders(id) ON DELETE CASCADE,
        event_key text NOT NULL UNIQUE,
        title text NOT NULL,
        message text NOT NULL,
        read_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);

    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS craftsman_notification_inbox_idx
      ON craftsman_notification(craftsman_id, created_at DESC)
    `);

    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS craftsman_notification_unread_idx
      ON craftsman_notification(craftsman_id, read_at)
    `);
  })().catch((error) => {
    notificationMigration = undefined;
    throw error;
  });

  return notificationMigration;
}
