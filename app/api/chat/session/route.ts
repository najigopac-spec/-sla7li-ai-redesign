import { createHash, randomBytes } from 'node:crypto';
import { and, eq, isNull, or, gt } from 'drizzle-orm';
import { cookies } from 'next/headers';

import { openDb } from '@/lib/db';
import { ensureChatTables } from '@/lib/chat-migration';
import { hashCustomerChatToken } from '@/lib/chat-security';

export const runtime = 'nodejs';

const COOKIE_NAME = 'sla7li_chat_session';
const SESSION_DAYS = 30;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);

    if (
      !body ||
      typeof body.token !== 'string' ||
      body.token.length > 100
    ) {
      return Response.json(
        { ok: false, error: 'الرابط غير صالح.' },
        { status: 400 }
      );
    }

    const tokenHash = hashCustomerChatToken(body.token);

    if (!tokenHash) {
      return Response.json(
        { ok: false, error: 'الرابط غير صالح.' },
        { status: 400 }
      );
    }

    await ensureChatTables();

    const db = await openDb();

    const [conversation] = await db.execute<{
      id: string;
    }>(
      (await import('drizzle-orm')).sql`
        SELECT id
        FROM service_conversation
        WHERE customer_token_hash = ${tokenHash}
          AND revoked_at IS NULL
          AND (
            customer_token_expires_at IS NULL
            OR customer_token_expires_at > now()
          )
        LIMIT 1
      `
    );

    if (!conversation) {
      return Response.json(
        { ok: false, error: 'الرابط منتهي أو غير صالح.' },
        { status: 401 }
      );
    }

    const sessionToken = randomBytes(32).toString('base64url');

    const sessionHash = createHash('sha256')
      .update(sessionToken)
      .digest('hex');

    const expiresAt = new Date(
      Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000
    );

    await db.execute(
      (await import('drizzle-orm')).sql`
        INSERT INTO chat_access_session (
          conversation_id,
          session_token_hash,
          expires_at
        )
        VALUES (
          ${conversation.id},
          ${sessionHash},
          ${expiresAt.toISOString()}
        )
      `
    );

    const cookieStore = await cookies();

    cookieStore.set(COOKIE_NAME, sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/api/chat',
      expires: expiresAt
    });

    return Response.json({
      ok: true,
      message: 'تم التحقق من الرابط بنجاح.'
    });
  } catch (error) {
    console.error('Chat session creation failed:', error);

    return Response.json(
      { ok: false, error: 'تعذر فتح المحادثة حالياً.' },
      { status: 503 }
    );
  }
}
