
import { cookies } from 'next/headers';
import { sql } from 'drizzle-orm';
import { openDb } from '@/lib/db';
import {
  ensureCraftsmanAuthTables,
  hashCraftsmanSessionToken,
} from '@/lib/craftsman-auth';

export const runtime = 'nodejs';

const COOKIE_NAME = 'sla7li_craftsman_session';

async function getCraftsman() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) return null;

  const tokenHash = hashCraftsmanSessionToken(token);
  if (!tokenHash) return null;

  const db = await openDb();

  const result = await db.execute<{
    id: string;
  }>(sql`
    SELECT c.id
    FROM craftsman c
    JOIN craftsman_session s
      ON s.craftsman_id = c.id
    WHERE s.token_hash = ${tokenHash}
      AND s.expires_at > now()
      AND s.revoked_at IS NULL
      AND c.status = 'approved'
    LIMIT 1
  `);

  return result.rows[0] ?? null;
}

// GET: Read conversation messages
export async function GET(request: Request) {
  try {
    await ensureCraftsmanAuthTables();

    const craftsman = await getCraftsman();

    if (!craftsman) {
      return Response.json(
        { ok: false, error: 'غير مصرح لك.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const serviceOrderId = searchParams.get('serviceOrderId');

    if (
      !serviceOrderId ||
      !/^[0-9a-f-]{36}$/i.test(serviceOrderId)
    ) {
      return Response.json(
        { ok: false, error: 'رقم الطلب غير صحيح.' },
        { status: 400 }
      );
    }

    const db = await openDb();

    const order = await db.execute(sql`
      SELECT id
      FROM service_orders
      WHERE id = ${serviceOrderId}
        AND craftsman_id = ${craftsman.id}
      LIMIT 1
    `);

    if (!order.rows.length) {
      return Response.json(
        { ok: false, error: 'الطلب غير موجود.' },
        { status: 404 }
      );
    }

    const conversation = await db.execute<{
      id: string;
    }>(sql`
      SELECT id
      FROM conversations
      WHERE service_order_id = ${serviceOrderId}
        AND craftsman_id = ${craftsman.id}
      LIMIT 1
    `);

    if (!conversation.rows.length) {
      return Response.json({
        ok: true,
        messages: [],
      });
    }

    const conversationId = conversation.rows[0].id;

    const result = await db.execute(sql`
      SELECT id, sender_type, content, created_at
      FROM messages
      WHERE conversation_id = ${conversationId}
      ORDER BY created_at ASC
      LIMIT 100
    `);

    return Response.json({
      ok: true,
      messages: result.rows,
    });

  } catch (error) {
    console.error('Read messages error:', error);

    return Response.json(
      { ok: false, error: 'تعذرت قراءة الرسائل.' },
      { status: 500 }
    );
  }
}

// POST: Send a message
export async function POST(request: Request) {
  try {
    const origin = request.headers.get('origin');

    if (!origin || origin !== new URL(request.url).origin) {
      return Response.json(
        { ok: false, error: 'طلب غير مسموح.' },
        { status: 403 }
      );
    }

    await ensureCraftsmanAuthTables();

    const craftsman = await getCraftsman();

    if (!craftsman) {
      return Response.json(
        { ok: false, error: 'غير مصرح لك.' },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);

    const serviceOrderId =
      typeof body?.serviceOrderId === 'string'
        ? body.serviceOrderId
        : '';

    const content =
      typeof body?.content === 'string'
        ? body.content.trim()
        : '';

    if (
      !/^[0-9a-f-]{36}$/i.test(serviceOrderId) ||
      !content ||
      content.length > 5000
    ) {
      return Response.json(
        { ok: false, error: 'بيانات الرسالة غير صحيحة.' },
        { status: 400 }
      );
    }

    const db = await openDb();

    const order = await db.execute(sql`
      SELECT id
      FROM service_orders
      WHERE id = ${serviceOrderId}
        AND craftsman_id = ${craftsman.id}
      LIMIT 1
    `);

    if (!order.rows.length) {
      return Response.json(
        { ok: false, error: 'الطلب غير موجود.' },
        { status: 404 }
      );
    }

    await db.execute(sql`
      INSERT INTO conversations (
        service_order_id,
        craftsman_id
      )
      VALUES (
        ${serviceOrderId},
        ${craftsman.id}
      )
      ON CONFLICT (service_order_id) DO NOTHING
    `);

    const conversation = await db.execute<{
      id: string;
    }>(sql`
      SELECT id
      FROM conversations
      WHERE service_order_id = ${serviceOrderId}
        AND craftsman_id = ${craftsman.id}
      LIMIT 1
    `);

    if (!conversation.rows.length) {
      return Response.json(
        { ok: false, error: 'تعذر إنشاء المحادثة.' },
        { status: 500 }
      );
    }

    const conversationId = conversation.rows[0].id;

    const result = await db.execute(sql`
      INSERT INTO messages (
        conversation_id,
        sender_type,
        sender_id,
        content
      )
      VALUES (
        ${conversationId},
        'craftsman',
        ${craftsman.id},
        ${content}
      )
      RETURNING id, sender_type, content, created_at
    `);

    return Response.json(
      {
        ok: true,
        message: result.rows[0],
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Send message error:', error);

    return Response.json(
      { ok: false, error: 'تعذر إرسال الرسالة.' },
      { status: 500 }
    );
  }
}
