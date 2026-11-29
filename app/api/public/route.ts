
import { randomUUID } from 'crypto';
import { guardPublicSubmission } from '@/lib/public-form-guard';
import { openDb } from '@/lib/db';
import { craftsmen, serviceOrders } from '@/lib/schema';
import { SAVE_ERROR, normalizePhone } from '@/lib/validation/submissions';
import { eq } from 'drizzle-orm';

const PUBLIC_SUBMISSION = {
  resource: 'service-orders',
  moderation: 'review',
  rateLimit: {
    max: 5,
    windowMs: 60_000
  },
  honeypot: true
} as const;

const DESCRIPTION_MAX = 600;
const NAME_MAX = 80;
const PHONE_MAX = 30;

function cleanText(value: unknown, max: number) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, max);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  const rejected = guardPublicSubmission(
    request,
    PUBLIC_SUBMISSION,
    body
  );

  if (rejected) return rejected;

  if (!body || typeof body !== 'object') {
    return Response.json(
      { ok: false, error: 'البيانات غير صحيحة.' },
      { status: 400 }
    );
  }

  const customerName = cleanText(body.customerName, NAME_MAX);
  const customerPhone = normalizePhone(
    cleanText(body.customerPhone, PHONE_MAX)
  );
  const city = cleanText(body.city, 100);
  const serviceDescription = cleanText(
    body.serviceDescription,
    DESCRIPTION_MAX
  );
  const craftsmanId = cleanText(body.craftsmanId, 64);
  const serviceAmount = Number(body.serviceAmount);
  const submissionToken = cleanText(body.submissionToken, 64);

  if (
    !customerName ||
    !customerPhone ||
    !city ||
    !serviceDescription ||
    !craftsmanId ||
    !Number.isFinite(serviceAmount) ||
    serviceAmount <= 0 ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(submissionToken)
  ) {
    return Response.json(
      { ok: false, error: 'المرجو مراجعة البيانات.' },
      { status: 400 }
    );
  }

  if (!/^\+212[5-7][0-9]{8}$/.test(customerPhone)) {
    return Response.json(
      {
        ok: false,
        error: 'رقم الهاتف غير صحيح.',
        fields: { customerPhone: 'رقم الهاتف غير صحيح.' }
      },
      { status: 400 }
    );
  }

  const amountInCents = Math.round(serviceAmount * 100);

  if (
    amountInCents <= 0 ||
    amountInCents > 100_000_000_000
  ) {
    return Response.json(
      { ok: false, error: 'المبلغ غير صالح.' },
      { status: 400 }
    );
  }

  const amount = amountInCents / 100;
  const platformFee = Math.round(amountInCents * 10 / 100) / 100;
  const craftsmanAmount = amount - platformFee;

  try {
    const db = await openDb();

    const [craftsman] = await db
      .select({ id: craftsmen.id })
      .from(craftsmen)
      .where(eq(craftsmen.id, craftsmanId))
      .limit(1);

    if (!craftsman) {
      return Response.json(
        { ok: false, error: 'الصنايعي غير موجود.' },
        { status: 404 }
      );
    }

    const [approvedCraftsman] = await db
      .select({ id: craftsmen.id })
      .from(craftsmen)
      .where(eq(craftsmen.id, craftsmanId))
      .limit(1);

    if (!approvedCraftsman) {
      return Response.json(
        { ok: false, error: 'الصنايعي غير موجود.' },
        { status: 404 }
      );
    }

    const token = submissionToken || randomUUID();

    const [row] = await db
      .insert(serviceOrders)
      .values({
        craftsmanId,
        customerName,
        customerPhone,
        city,
        serviceDescription,
        serviceAmount: amount.toFixed(2),
        platformFeePercent: '10',
        platformFeeAmount: platformFee.toFixed(2),
        craftsmanAmount: craftsmanAmount.toFixed(2),
        status: 'new',
        paymentStatus: 'unpaid',
        submissionToken: token
      })
      .onConflictDoNothing({
        target: serviceOrders.submissionToken
      })
      .returning({ id: serviceOrders.id });

    if (!row) {
      return Response.json(
        { ok: false, error: 'سبق إرسال هذا الطلب.' },
        { status: 409 }
      );
    }

    return Response.json(
      {
        ok: true,
        mode: 'real',
        id: row.id,
        platformFee,
        craftsmanAmount,
        message: 'توصلنا بطلب الخدمة.'
      },
      { status: 201 }
    );
  } catch {
    return Response.json(
      { ok: false, error: SAVE_ERROR },
      { status: 503 }
    );
  }
}
