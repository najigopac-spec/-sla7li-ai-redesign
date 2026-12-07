
import { sql } from 'drizzle-orm';

import { openDb } from '@/lib/db';
import { ensureChatTables } from '@/lib/chat-migration';
import { getAuthenticatedCraftsman } from '@/lib/craftsman-session';
import { isUuid } from '@/lib/validation/submissions';

export const runtime = 'nodejs';

type RouteContext = {
  params: Promise<{
    conversationId: string;
  }>;
};

async function getOwnedConversation(
  conversationId: string,
  craftsmanId: string
) {
  const db = await openDb();

  const result = await db.execute<{ id: string }>(sql`
    SELECT c.id
    FROM service_conversation c
    INNER JOIN service_orders o
      ON o.id = c.service_order_id
    WHERE
      c.id = ${conversationId}
      AND o.craftsman_id = ${craftsmanId}
      AND c.revoked_at IS NULL
    LIMIT 1
  `);

  return result.rows[0] ?? null;
}

export async function GET(
  request: Request,
  context: RouteContext
) {
  try {
    const craftsman = await getAuthenticatedCraftsman();

    if (!craftsman) {
      return Response.json(
        { ok: false, error: 'خاصك تسجل الدخول.' },
        { status: 401 }
      );
    }

    const { conversationId } = await context.params;

    if (!isUuid(conversationId)) {
      return Response.json(
        { ok: false, error: 'المحادثة غير صالحة.' },
        { status: 400 }
      );
    }

    await ensureChatTables();

    const db = await openDb();

    const conversation = await getOwnedConversation(
      conversationId,
      craftsman.id
    );

    if (!conversation) {
      return Response.json(
        { ok: false, error: 'المحادثة غير موجودة أو غير مسموح بها.' },
        { status: 404 }
      );
    }

    const result = await db.execute<{
      id: string;
      sender_type: string;
      message: string;
      created_at: Date;
    }>(sql`
      SELECT
        id,
        sender_type,
        message,
        created_at
      FROM conversation_message
      WHERE conversation_id = ${conversationId}
      ORDER BY created_at DESC
      LIMIT 100
    `);

    return Response.json({
      ok: true,
      messages: result.rows.reverse()
    });

  } catch (error) {
    console.error('Craftsman message loading failed:', error);

    return Response.json(
      { ok: false, error: 'تعذر تحميل الرسائل حالياً.' },
      { status: 503 }
    );
  }
}

export async function POST(
  request: Request,
  context: RouteContext
) {
  try {
    const origin = request.headers.get('origin');

    if (!origin || origin !== new URL(request.url).origin) {
      return Response.json(
        { ok: false, error: 'طلب غير مسموح.' },
        { status: 403 }
      );
    }

    const craftsman = await getAuthenticatedCraftsman();

    if (!craftsman) {
      return Response.json(
        { ok: false, error: 'خاصك تسجل الدخول.' },
        { status: 401 }
      );
    }

    const { conversationId } = await context.params;

    if (!isUuid(conversationId)) {
      return Response.json(
        { ok: false, error: 'المحادثة غير صالحة.' },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => null);

    const message =
      typeof body?.message === 'string'
        ? body.message.trim()
        : '';

    if (!message || message.length > 3000) {
      return Response.json(
        { ok: false, error: 'الرسالة خاصها تكون بين حرف واحد و3000 حرف.' },
        { status: 400 }
      );
    }

    await ensureChatTables();

    const db = await openDb();

    const conversation = await getOwnedConversation(
      conversationId,
      craftsman.id
    );

    if (!conversation) {
      return Response.json(
        { ok: false, error: 'المحادثة غير موجودة أو غير مسموح بها.' },
        { status: 404 }
      );
    }

    const result = await db.execute<{
      id: string;
      sender_type: string;
      message: string;
      created_at: Date;
    }>(sql`
      INSERT INTO conversation_message (
        conversation_id,
        sender_type,
        sender_id,
        message
      )
      VALUES (
        ${conversationId},
        'craftsman',
        ${craftsman.id},
        ${message}
      )
      RETURNING id, sender_type, message, created_at
    `);

    return Response.json({
      ok: true,
      message: result.rows[0]
    }, { status: 201 });

  } catch (error) {
    console.error('Craftsman message sending failed:', error);

    return Response.json(
      { ok: false, error: 'تعذر إرسال الرسالة حالياً.' },
      { status: 503 }
    );
  }
}
