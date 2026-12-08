
import { sql } from 'drizzle-orm';
import { openDb } from '@/lib/db';

/**
 * تهيئة جدول إشعارات الصنايعية.
 * لا يتم إنشاء الجدول إلا مرة واحدة أثناء تشغيل التطبيق.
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
