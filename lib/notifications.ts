/** One state machine for email/SMS/push. The application supplies durable storage and delivery. */
export type NotificationStatus = "pending" | "sent" | "failed";
export interface NotificationStore {
  /** Atomic insert-or-claim: absent/failed -> pending; sent/pending -> null.
   * Return a unique attempt token. The store must persist before resolving.
   * Scope eventKey to event + channel + recipient; enforce uniqueness in the DB.
   */
  claim(eventKey: string): Promise<string | null>;
  /** Compare-and-set on eventKey + attempt + pending; stale attempts cannot finish another claim. */
  finish(eventKey: string, attempt: string, status: "sent" | "failed"): Promise<void>;
}

export type NotificationResult = { status: "sent" | "skipped" } | { status: "failed"; error: unknown };

export async function sendNotification(
  store: NotificationStore,
  eventKey: string,
  deliver: (idempotencyKey: string) => Promise<void>,
): Promise<NotificationResult> {
  const attempt = await store.claim(eventKey);
  if (attempt === null) return { status: "skipped" };
  try {
    // A stable provider idempotency key also covers an ambiguous transport failure.
    await deliver(eventKey);
  } catch (error) {
    await store.finish(eventKey, attempt, "failed");
    return { status: "failed", error };
  }
  // If persisting sent fails, retain pending; a successful delivery is not a failed send.
  await store.finish(eventKey, attempt, "sent");
  return { status: "sent" };
}

/** PostgreSQL adapter: use the project's existing query function and connection.
 * Install NOTIFICATION_TABLE_SQL in its ordinary migration, not on every send.
 * No expiry steals an active delivery. Reconcile crash-left pending rows with the
 * provider using event_key before changing them to failed/sent.
 */
export const NOTIFICATION_TABLE_SQL = `CREATE TABLE IF NOT EXISTS notification_deliveries (
  event_key text PRIMARY KEY,
  status text NOT NULL CHECK (status IN ('pending', 'sent', 'failed')),
  attempt text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
)`;

export function postgresNotificationStore(query: (sql: string, values: string[]) => Promise<{ rows: Record<string, unknown>[] }>): NotificationStore {
  return {
    async claim(eventKey) {
      const attempt = crypto.randomUUID();
      const result = await query(`INSERT INTO notification_deliveries (event_key,status,attempt)
        VALUES ($1,'pending',$2)
        ON CONFLICT (event_key) DO UPDATE SET status='pending', attempt=EXCLUDED.attempt, updated_at=now()
        WHERE notification_deliveries.status='failed' RETURNING attempt`, [eventKey, attempt]);
      return result.rows.length ? attempt : null;
    },
    async finish(eventKey, attempt, status) {
      await query(`UPDATE notification_deliveries SET status=$3, updated_at=now()
        WHERE event_key=$1 AND attempt=$2 AND status='pending'`, [eventKey, attempt, status]);
    },
  };
}
