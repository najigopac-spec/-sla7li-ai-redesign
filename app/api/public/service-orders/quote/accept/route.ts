
import { createHash } from 'node:crypto';
import { and, eq, sql } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { openDb } from '@/lib/db';
import { serviceOrders } from '@/lib/schema';
import { ensureChatTables } from '@/lib/chat-migration';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const COOKIE_NAME = 'sla7li_chat_session';
const DEPOSIT_PERCENT = 10;
const PLATFORM_COMMISSION_PERCENT = 0;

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

    if (
      typeof body?.orderId !== 'string' ||
      !/^[0-9a-f-]{36}$/i.test(body.orderId)
    ) {
      return Response.json(
        { ok: false, error: 'الطلب غير صالح.' },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const sessionToken = cookieStore.get(COOKIE_NAME)?.value;

    if (!sessionToken) {
      return Response.json(
        { ok: false, error: 'حل رابط المحادثة ديالك أولاً.' },
        { status: 401 }
      );
    }

    const sessionHash = createHash('sha256')
      .update(sessionToken)
      .digest('hex');

    await ensureChatTables();

    const db = await openDb();

    const auth = await db.execute<{ order_id: string }>(sql`
      SELECT c.service_order_id AS order_id
      FROM chat_access_session s
      JOIN service_conversation c
        ON c.id = s.conversation_id
      WHERE s.session_token_hash = ${sessionHash}
        AND s.revoked_at IS NULL
        AND s.expires_at > now()
        AND c.revoked_at IS NULL
      LIMIT 1
    `);

    const authorizedOrder = auth.rows[0]?.order_id;

    if (authorizedOrder !== body.orderId) {
      return Response.json(
        { ok: false, error: 'ما عندكش صلاحية لهاد الطلب.' },
        { status: 403 }
      );
    }

    const [order] = await db
      .select({
        quoteAmount: serviceOrders.quoteAmount,
        quoteStatus: serviceOrders.quoteStatus
      })
      .from(serviceOrders)
      .where(eq(serviceOrders.id, authorizedOrder))
      .limit(1);

    if (
      !order ||
      order.quoteStatus !== 'pending_customer' ||
      !order.quoteAmount
    ) {
      return Response.json(
        { ok: false, error: 'ما كاينش ثمن نهائي ينتظر الموافقة.' },
        { status: 409 }
      );
    }

    const paymentPlan =
      body.paymentPlan === 'after_service'
        ? 'after_service'
        : body.paymentPlan === 'deposit'
          ? 'deposit'
          : '';

    if (!paymentPlan) {
      return Response.json(
        { ok: false, error: 'اختار طريقة الأداء.' },
        { status: 400 }
      );
    }

    const finalAmount = Number(order.quoteAmount);

    if (!Number.isFinite(finalAmount) || finalAmount <= 0) {
      return Response.json(
        { ok: false, error: 'الثمن النهائي غير صالح.' },
        { status: 400 }
      );
    }

    const deposit =
      paymentPlan === 'deposit'
        ? (
            Math.round(
              finalAmount * DEPOSIT_PERCENT
            ) / 100
          ).toFixed(2)
        : '0.00';

    // عمولة المنصة 0% في البداية
    const fee = (
      finalAmount * PLATFORM_COMMISSION_PERCENT / 100
    ).toFixed(2);

    // الصنايعي يستلم كامل ثمن الخدمة
    const craftsmanAmount = (
      finalAmount - Number(fee)
    ).toFixed(2);

    const [updated] = await db
      .update(serviceOrders)
      .set({
        quoteStatus: 'accepted',
        quoteAcceptedAt: new Date(),
        serviceAmount: finalAmount.toFixed(2),
        depositAmount: deposit,
        depositStatus: 'not_submitted',
        paymentPlan,
        platformFeePercent: String(PLATFORM_COMMISSION_PERCENT),
        platformFeeAmount: fee,
        craftsmanAmount,
        updatedAt: new Date()
      })
      .where(
        and(
          eq(serviceOrders.id, authorizedOrder),
          eq(serviceOrders.quoteStatus, 'pending_customer')
        )
      )
      .returning({ id: serviceOrders.id });

    if (!updated) {
      return Response.json(
        { ok: false, error: 'تبدلات حالة الثمن. عاود تحديث المحادثة.' },
        { status: 409 }
      );
    }

    return Response.json({
      ok: true,
      depositAmount: deposit,
      platformFeePercent: PLATFORM_COMMISSION_PERCENT,
      platformFeeAmount: fee,
      craftsmanAmount,
      message:
        paymentPlan === 'deposit'
          ? 'تم قبول الثمن. العربون هو 10% من الثمن النهائي.'
          : 'تم قبول الثمن. اخترت الأداء بعد إتمام الخدمة.'
    });

  } catch (error) {
    console.error('Customer quote acceptance failed:', error);

    return Response.json(
      { ok: false, error: 'تعذر تأكيد الثمن حالياً.' },
      { status: 503 }
    );
  }
}
