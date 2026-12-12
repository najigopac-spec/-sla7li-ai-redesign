
import { createHash } from 'node:crypto';
import { sql } from 'drizzle-orm';
import { cookies } from 'next/headers';

import { openDb } from '@/lib/db';
import { ensureChatTables } from '@/lib/chat-migration';

export const runtime = 'nodejs';

const COOKIE_NAME = 'sla7li_chat_session';

async function getSessionHash() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) {
    return null;
  }

  return createHash('sha256').update(token).digest('hex');
}

function sameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  return Boolean(origin && origin === new URL(request.url).origin);
}

export async function GET(request: Request) {
  try {
    if (!sameOrigin(request)) {
      return Response.json(
        { ok: false, error: 'طلب غير مسموح.' },
        { status: 403 }
      );
    }

    const sessionHash = await getSessionHash();

    if (!sessionHash) {
      return Response.json(
        { ok: false, error: 'خاصك تفتح رابط المحادثة من جديد.' },
        { status: 401 }
      );
    }

    await ensureChatTables();
    const db = await openDb();

    const session = await db.execute<{ conversation_id: string }>(sql`
      SELECT s.conversation_id
      FROM chat_access_session s
      INNER JOIN service_conversation c
        ON c.id = s.conversation_id
      WHERE s.session_token_hash = ${sessionHash}
        AND s.revoked_at IS NULL
        AND s.expires_at > now()
        AND c.revoked_at IS NULL
      LIMIT 1
    `);

    const conversationId = session.rows[0]?.conversation_id;

    if (!conversationId) {
      return Response.json(
        { ok: false, error: 'الجلسة منتهية أو غير صالحة.' },
        { status: 401 }
      );
    }

    const result = await db.execute<{
      id: string;
      sender_type: string;
      message: string;
      created_at: Date;
    }>(sql`
      SELECT id, sender_type, message, created_at
      FROM conversation_message
      WHERE conversation_id = ${conversationId}
      ORDER BY created_at ASC
      LIMIT 100
    `);

    const orderResult = await db.execute<{
      id: string; customer_phone: string; quote_amount: string | null;
      quote_status: string; quote_message: string | null; deposit_amount: string;
      deposit_status: string; deposit_method: string | null; payment_plan: string;
    }>(sql`
      SELECT o.id, o.customer_phone, o.quote_amount, o.quote_status,
             o.quote_message, o.deposit_amount, o.deposit_status, o.deposit_method, o.payment_plan
      FROM service_orders o
      JOIN service_conversation c ON c.service_order_id = o.id
      WHERE c.id = ${conversationId}
      LIMIT 1
    `);

    return Response.json({
      ok: true,
      messages: result.rows,
      order: orderResult.rows[0] || null,
      paymentDetails: { rib: process.env.DEPOSIT_RIB || '', cashPlusPhone: process.env.CASHPLUS_PHONE || '', accountName: process.env.DEPOSIT_ACCOUNT_NAME || '' }
    });
  } catch (error) {
    console.error('Chat messages read failed:', error);

    return Response.json(
      { ok: false, error: 'تعذر تحميل الرسائل.' },
      { status: 503 }
    );
  }
}

export async function POST(request: Request) {
  try {
    if (!sameOrigin(request)) {
      return Response.json(
        { ok: false, error: 'طلب غير مسموح.' },
        { status: 403 }
      );
    }

    const sessionHash = await getSessionHash();

    if (!sessionHash) {
      return Response.json(
        { ok: false, error: 'خاصك تفتح رابط المحادثة من جديد.' },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    const message =
      body && typeof body.message === 'string'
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

    const result = await db.execute<{ id: string }>(sql`
      INSERT INTO conversation_message (
        conversation_id,
        sender_type,
        sender_id,
        message
      )
      SELECT
        s.conversation_id,
        'customer',
        NULL,
        ${message}
      FROM chat_access_session s
      INNER JOIN service_conversation c
        ON c.id = s.conversation_id
      WHERE s.session_token_hash = ${sessionHash}
        AND s.revoked_at IS NULL
        AND s.expires_at > now()
        AND c.revoked_at IS NULL
      RETURNING id
    `);

    if (!result.rows[0]) {
      return Response.json(
        { ok: false, error: 'الجلسة منتهية أو غير صالحة.' },
        { status: 401 }
      );
    }

    return Response.json({
      ok: true,
      message: 'تم إرسال الرسالة.'
    });
  } catch (error) {
    console.error('Chat message send failed:', error);

    return Response.json(
      { ok: false, error: 'تعذر إرسال الرسالة.' },
      { status: 503 }
    );
  }
}
