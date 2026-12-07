import { sql } from 'drizzle-orm';
import { openDb } from './db';

let initialization: Promise<void> | undefined;

export async function ensureChatTables() {
  if (initialization) return initialization;

  initialization = (async () => {
    const db = await openDb();

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS service_conversation (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        service_order_id uuid NOT NULL UNIQUE
          REFERENCES service_orders(id) ON DELETE CASCADE,
        customer_token_hash text NOT NULL UNIQUE,
        customer_token_expires_at timestamptz,
        revoked_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS conversation_message (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        conversation_id uuid NOT NULL
          REFERENCES service_conversation(id) ON DELETE CASCADE,
        sender_type text NOT NULL
          CHECK (sender_type IN ('customer', 'craftsman', 'admin')),
        sender_id uuid,
        message text NOT NULL
          CHECK (char_length(message) BETWEEN 1 AND 3000),
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);

    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS conversation_message_history_idx
      ON conversation_message(conversation_id, created_at)
    `);

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS chat_access_session (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        conversation_id uuid NOT NULL
          REFERENCES service_conversation(id) ON DELETE CASCADE,
        session_token_hash text NOT NULL UNIQUE,
        expires_at timestamptz NOT NULL,
        revoked_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);

    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS chat_access_session_expiry_idx
      ON chat_access_session(expires_at)
    `);
  })().catch(error => {
    initialization = undefined;
    throw error;
  });

  return initialization;
}
