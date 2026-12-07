
import { sql } from 'drizzle-orm';

import { openDb } from '@/lib/db';
import { ensureChatTables } from '@/lib/chat-migration';
import { getAuthenticatedCraftsman } from '@/lib/craftsman-session';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const craftsman = await getAuthenticatedCraftsman();

    if (!craftsman) {
      return Response.json(
        { ok: false, error: 'خاصك تسجل الدخول بحساب صنايعي معتمد.' },
        { status: 401 }
      );
    }

    await ensureChatTables();

    const db = await openDb();

    const result = await db.execute<{
      conversation_id: string;
      order_id: string;
      customer_name: string;
      city: string;
      service_description: string;
      order_status: string;
      created_at: Date;
      last_message: string | null;
      last_message_at: Date | null;
    }>(sql`
      SELECT
        c.id AS conversation_id,
        o.id AS order_id,
        o.customer_name,
        o.city,
        o.service_description,
        o.status AS order_status,
        o.created_at,
        latest.message AS last_message,
        latest.created_at AS last_message_at
      FROM service_conversation c
      INNER JOIN service_orders o
        ON o.id = c.service_order_id
      LEFT JOIN LATERAL (
        SELECT
          m.message,
          m.created_at
        FROM conversation_message m
        WHERE m.conversation_id = c.id
        ORDER BY m.created_at DESC
        LIMIT 1
      ) latest ON true
      WHERE
        o.craftsman_id = ${craftsman.id}
        AND c.revoked_at IS NULL
      ORDER BY
        COALESCE(latest.created_at, c.created_at) DESC
      LIMIT 100
    `);

    return Response.json({
      ok: true,
      conversations: result.rows
    });

  } catch (error) {
    console.error('Craftsman conversations failed:', error);

    return Response.json(
      { ok: false, error: 'تعذر تحميل المحادثات حالياً.' },
      { status: 503 }
    );
  }
}
