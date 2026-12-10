
import { and, eq, sql } from 'drizzle-orm';

import { guardPublicSubmission } from '@/lib/public-form-guard';
import { openDb } from '@/lib/db';
import { craftsmen, serviceOrders } from '@/lib/schema';
import { cities, isOption, DESCRIPTION_MAX } from '@/lib/constants';
import {
  isUuid,
  normalizePhone,
  SAVE_ERROR
} from '@/lib/validation/submissions';

import { createCustomerChatToken } from '@/lib/chat-security';
import { ensureChatTables } from '@/lib/chat-migration';
import { ensureCraftsmanNotificationTable } from '@/lib/notifications';

const PUBLIC_SUBMISSION = {
  resource: 'service-orders',
  moderation: 'auto',
  rateLimit: {
    max: 5,
    windowMs: 60_000
  },
  honeypot: true
} as const;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  const rejected = guardPublicSubmission(
    request,
    PUBLIC_SUBMISSION,
    body
  );

  if (rejected) return rejected;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return Response.json(
      { ok: false, error: 'المرجو مراجعة البيانات.' },
      { status: 400 }
    );
  }

  const data = body as Record<string, unknown>;

  const read = (key: string): string =>
    typeof data[key] === 'string'
      ? (data[key] as string).trim()
      : '';

  const craftsmanId = read('craftsmanId');
  const customerName = read('customerName');
  const customerPhone = normalizePhone(read('customerPhone'));
  const city: string = read('city');
  const serviceDescription = read('serviceDescription');
  const submissionToken = read('submissionToken');
  const amountText = read('serviceAmount');

  const fields: Record<string, string> = {};

  if (!isUuid(craftsmanId)) {
    fields.craftsmanId = 'الصنايعي غير صالح.';
  }

  if (!customerName || customerName.length > 80) {
    fields.customerName = 'المرجو كتابة الاسم.';
  }

  if (!customerPhone) {
    fields.customerPhone = 'المرجو كتابة رقم هاتف مغربي صالح.';
  }

  // Validate custom city BEFORE isOption narrows the type.
  const validCustomCity =
    city.length >= 2 &&
    city.length <= 80 &&
    /^[\p{L}\p{M} .'-]+$/u.test(city);

  if (!isOption(cities, city) && !validCustomCity) {
    fields.city = 'المرجو اختيار المدينة أو كتابة اسمها.';
  }

  if (
    !serviceDescription ||
    serviceDescription.length > DESCRIPTION_MAX
  ) {
    fields.serviceDescription = 'المرجو وصف الخدمة باختصار.';
  }

  if (!isUuid(submissionToken)) {
    fields.submissionToken = 'أعد تحميل الصفحة وحاول مجدداً.';
  }

  if (!/^\d{1,10}(\.\d{1,2})?$/.test(amountText)) {
    fields.serviceAmount = 'المرجو إدخال مبلغ صحيح.';
  }

  const amount = Number(amountText);
  const amountCents = Math.round(amount * 100);

  if (
    !Number.isSafeInteger(amountCents) ||
    amountCents <= 0 ||
    amountCents > 999999999999
  ) {
    fields.serviceAmount = 'المبلغ غير صالح.';
  }

  if (Object.keys(fields).length) {
    return Response.json(
      {
        ok: false,
        error: 'المرجو مراجعة البيانات.',
        fields
      },
      { status: 400 }
    );
  }

  try {
    const db = await openDb();

    const [approvedCraftsman] = await db
      .select({ id: craftsmen.id })
      .from(craftsmen)
      .where(
        and(
          eq(craftsmen.id, craftsmanId),
          eq(craftsmen.status, 'approved')
        )
      )
      .limit(1);

    if (!approvedCraftsman) {
      return Response.json(
        {
          ok: false,
          error: 'هذا الصنايعي غير متاح لاستقبال الطلبات.'
        },
        { status: 404 }
      );
    }

    const feeCents = Math.round(amountCents * 0.10);

    const configuredDepositPercent = Number(
      process.env.DEPOSIT_PERCENT || 20
    );

    const depositPercent = Number.isFinite(configuredDepositPercent)
      ? Math.min(50, Math.max(1, configuredDepositPercent))
      : 20;

    const depositCents = Math.round(
      amountCents * depositPercent / 100
    );

    const craftsmanCents = amountCents - feeCents;

    const money = (cents: number) =>
      (cents / 100).toFixed(2);

    await ensureChatTables();
    await ensureCraftsmanNotificationTable();

    const result = await db.transaction(async (tx) => {
      const [created] = await tx
        .insert(serviceOrders)
        .values({
          craftsmanId,
          customerName,
          customerPhone,
          city,
          serviceDescription,
          serviceAmount: money(amountCents),
          platformFeePercent: '10',
          platformFeeAmount: money(feeCents),
          craftsmanAmount: money(craftsmanCents),
          status: 'new',
          paymentStatus: 'unpaid',
          depositAmount: money(depositCents),
          depositStatus: 'not_submitted',
          submissionToken
        })
        .onConflictDoNothing({
          target: serviceOrders.submissionToken
        })
        .returning({ id: serviceOrders.id });

      if (!created) return null;

      const { token, tokenHash } = createCustomerChatToken();

      await tx.execute(sql`
        INSERT INTO service_conversation (
          service_order_id,
          customer_token_hash
        )
        VALUES (
          ${created.id},
          ${tokenHash}
        )
      `);

      await tx.execute(sql`
        INSERT INTO craftsman_notification (
          craftsman_id,
          service_order_id,
          event_key,
          title,
          message
        )
        VALUES (
          ${craftsmanId},
          ${created.id},
          ${`new-service-order:${created.id}`},
          'طلب خدمة جديد',
          'توصلتي بطلب خدمة جديد. دخل لحسابك باش تشوف التفاصيل.'
        )
        ON CONFLICT (event_key) DO NOTHING
      `);

      return {
        orderId: created.id,
        customerToken: token
      };
    });

    if (!result) {
      return Response.json(
        {
          ok: true,
          message: 'تم استلام الطلب مسبقاً.'
        },
        { status: 200 }
      );
    }

    const chatUrl = new URL('/chat', request.url);
    chatUrl.hash = `token=${result.customerToken}`;

    return Response.json(
      {
        ok: true,
        orderId: result.orderId,
        depositPercent,
        depositAmount: money(depositCents),
        paymentDetails: {
          rib: process.env.DEPOSIT_RIB || '',
          cashPlusPhone: process.env.CASHPLUS_PHONE || '',
          accountName: process.env.DEPOSIT_ACCOUNT_NAME || ''
        },
        customerChatUrl: chatUrl.toString(),
        message: 'تم إرسال طلب الخدمة بنجاح.'
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Service order creation failed:', error);

    return Response.json(
      {
        ok: false,
        error: SAVE_ERROR
      },
      { status: 503 }
    );
  }
}
