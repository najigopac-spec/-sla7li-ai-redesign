import { and, eq } from 'drizzle-orm';
import { openDb } from '@/lib/db';
import { serviceOrders } from '@/lib/schema';
import { getAuthenticatedCraftsman } from '@/lib/craftsman-session';
import { isUuid } from '@/lib/validation/submissions';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const origin = request.headers.get('origin');
    if (!origin || origin !== new URL(request.url).origin) {
      return Response.json({ ok: false, error: 'طلب غير مسموح.' }, { status: 403 });
    }
    const craftsman = await getAuthenticatedCraftsman();
    if (!craftsman) return Response.json({ ok: false, error: 'خاصك تدخل بحساب صنايعي.' }, { status: 401 });

    const body = await request.json().catch(() => null);
    const orderId = typeof body?.orderId === 'string' ? body.orderId : '';
    const amountText = typeof body?.amount === 'string' || typeof body?.amount === 'number' ? String(body.amount).trim() : '';
    const message = typeof body?.message === 'string' ? body.message.trim().slice(0, 500) : '';
    if (!isUuid(orderId) || !/^\d{1,10}(\.\d{1,2})?$/.test(amountText)) {
      return Response.json({ ok: false, error: 'دخل ثمن نهائي صحيح.' }, { status: 400 });
    }
    const cents = Math.round(Number(amountText) * 100);
    if (!Number.isSafeInteger(cents) || cents < 100 || cents > 999999999999) {
      return Response.json({ ok: false, error: 'الثمن خاصو يكون درهم واحد على الأقل.' }, { status: 400 });
    }
    const db = await openDb();
    const [order] = await db.select({ id: serviceOrders.id, status: serviceOrders.status, quoteStatus: serviceOrders.quoteStatus })
      .from(serviceOrders).where(and(eq(serviceOrders.id, orderId), eq(serviceOrders.craftsmanId, craftsman.id))).limit(1);
    if (!order || ['cancelled', 'completed'].includes(order.status)) {
      return Response.json({ ok: false, error: 'الطلب غير متاح لعرض الثمن.' }, { status: 404 });
    }
    if (order.quoteStatus === 'accepted') return Response.json({ ok: false, error: 'الزبون وافق بالفعل على الثمن.' }, { status: 409 });
    await db.update(serviceOrders).set({
      quoteAmount: (cents / 100).toFixed(2), quoteStatus: 'pending_customer',
      quoteMessage: message || null, quoteSubmittedAt: new Date(),
      depositAmount: '0.00', depositStatus: 'not_submitted', depositMethod: null,
      depositReceiptData: null, depositReceiptMime: null, depositReceiptName: null, depositSubmittedAt: null,
      updatedAt: new Date()
    }).where(and(eq(serviceOrders.id, orderId), eq(serviceOrders.craftsmanId, craftsman.id)));
    return Response.json({ ok: true, message: 'تم إرسال الثمن النهائي للزبون للموافقة.' });
  } catch (error) {
    console.error('Craftsman quote submission failed:', error);
    return Response.json({ ok: false, error: 'تعذر إرسال الثمن حالياً.' }, { status: 503 });
  }
}
