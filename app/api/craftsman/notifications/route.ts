
import { sql } from 'drizzle-orm';

import { openDb } from '@/lib/db';
import { getAuthenticatedCraftsman } from '@/lib/craftsman-session';
import { ensureCraftsmanNotificationTable } from '@/lib/notifications';
import { isUuid } from '@/lib/validation/submissions';

export const runtime = 'nodejs';

// عرض إشعارات الصنايعي
export async function GET() {
  try {
    const craftsman = await getAuthenticatedCraftsman();

    if (!craftsman) {
      return Response.json(
        { ok: false, error: 'خاصك تدخل بحساب صنايعي معتمد.' },
        { status: 401 }
      );
    }

    await ensureCraftsmanNotificationTable();

    const db = await openDb();

    const [notifications, unreadResult] = await Promise.all([
      db.execute<{
        id: string;
        title: string;
        message: string;
        service_order_id: string;
        read_at: Date | null;
        created_at: Date;
      }>(sql`
        SELECT
          id,
          title,
          message,
          service_order_id,
          read_at,
          created_at
        FROM craftsman_notification
        WHERE craftsman_id = ${craftsman.id}
        ORDER BY created_at DESC
        LIMIT 50
      `),

      db.execute<{ unread_count: number }>(sql`
        SELECT COUNT(*)::int AS unread_count
        FROM craftsman_notification
        WHERE craftsman_id = ${craftsman.id}
          AND read_at IS NULL
      `)
    ]);

    return Response.json({
      ok: true,
      notifications: notifications.rows,
      unreadCount: Number(unreadResult.rows[0]?.unread_count ?? 0)
    });

  } catch (error) {
    console.error('Craftsman notifications GET failed:', error);

    return Response.json(
      { ok: false, error: 'تعذر تحميل الإشعارات حالياً.' },
      { status: 503 }
    );
  }
}

// تعليم إشعار بأنه تقرى
export async function PATCH(request: Request) {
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
        { ok: false, error: 'خاصك تدخل بحساب صنايعي معتمد.' },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    const notificationId =
      typeof body?.notificationId === 'string'
        ? body.notificationId
        : '';

    if (!isUuid(notificationId)) {
      return Response.json(
        { ok: false, error: 'الإشعار غير صالح.' },
        { status: 400 }
      );
    }

    await ensureCraftsmanNotificationTable();

    const db = await openDb();

    const result = await db.execute<{ id: string }>(sql`
      UPDATE craftsman_notification
      SET read_at = now()
      WHERE id = ${notificationId}
        AND craftsman_id = ${craftsman.id}
        AND read_at IS NULL
      RETURNING id
    `);

    if (!result.rows.length) {
      return Response.json(
        { ok: false, error: 'الإشعار غير موجود أو تقرى من قبل.' },
        { status: 404 }
      );
    }

    return Response.json({
      ok: true,
      message: 'تم تعليم الإشعار بأنه تقرى.'
    });

  } catch (error) {
    console.error('Craftsman notifications PATCH failed:', error);

    return Response.json(
      { ok: false, error: 'تعذر تحديث الإشعار حالياً.' },
      { status: 503 }
    );
  }
}
