
import { cookies } from 'next/headers';
import { sql } from 'drizzle-orm';

import { openDb } from '@/lib/db';
import { normalizePhone } from '@/lib/validation/submissions';
import {
  ensureCraftsmanAuthTables,
  verifyCraftsmanPassword,
  createCraftsmanSessionToken,
} from '@/lib/craftsman-auth';

export const runtime = 'nodejs';

const COOKIE_NAME = 'sla7li_craftsman_session';

export async function POST(request: Request) {
  try {
    const origin = request.headers.get('origin');

    if (!origin || origin !== new URL(request.url).origin) {
      return Response.json(
        { ok: false, error: 'طلب غير مسموح.' },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => null);

    const rawPhone =
      typeof body?.phone === 'string' ? body.phone.trim() : '';

    const phone = normalizePhone(rawPhone);

    const password =
      typeof body?.password === 'string' ? body.password : '';

    if (!phone || !password || password.length > 128) {
      return Response.json(
        { ok: false, error: 'دخل رقم هاتف مغربي صحيح وكلمة المرور.' },
        { status: 400 }
      );
    }

    await ensureCraftsmanAuthTables();

    const db = await openDb();

    const result = await db.execute<{
      id: string;
      password_hash: string | null;
      status: string;
    }>(sql`
      SELECT id, password_hash, status
      FROM craftsman
      WHERE phone = ${phone}
      LIMIT 1
    `);

    const craftsman = result.rows[0];

    if (
      !craftsman ||
      !craftsman.password_hash ||
      !(await verifyCraftsmanPassword(
        password,
        craftsman.password_hash
      ))
    ) {
      return Response.json(
        {
          ok: false,
          error: 'رقم الهاتف أو كلمة المرور غير صحيحة.'
        },
        { status: 401 }
      );
    }

    if (craftsman.status !== 'approved') {
      return Response.json(
        {
          ok: false,
          error: 'الحساب ما زال في انتظار موافقة الإدارة.'
        },
        { status: 403 }
      );
    }

    const session = createCraftsmanSessionToken();

    await db.execute(sql`
      INSERT INTO craftsman_session (
        craftsman_id,
        token_hash,
        expires_at
      )
      VALUES (
        ${craftsman.id},
        ${session.tokenHash},
        now() + interval '30 days'
      )
    `);

    const cookieStore = await cookies();

    cookieStore.set(COOKIE_NAME, session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });

    return Response.json({
      ok: true,
      message: 'تم تسجيل الدخول بنجاح.',
    });

  } catch (error) {
    console.error('Craftsman login failed:', error);

    return Response.json(
      { ok: false, error: 'تعذر تسجيل الدخول حالياً.' },
      { status: 503 }
    );
  }
}
