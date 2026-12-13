import { and, eq } from 'drizzle-orm';
import { openDb } from '@/lib/db';
import { serviceOrders } from '@/lib/schema';
import { normalizePhone, isUuid } from '@/lib/validation/submissions';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const MAX_BYTES = 3 * 1024 * 1024;
const allowed = new Set(['image/jpeg', 'image/png', 'application/pdf']);

export async function POST(request: Request) {
  try {
    const origin = request.headers.get('origin');
    if (!origin || origin !== new URL(request.url).origin) {
      return Response.json({ ok: false, error: 'طلب غير مسموح.' }, { status: 403 });
    }
    const form = await request.formData();
    const orderId = String(form.get('orderId') || '');
    const phone = normalizePhone(String(form.get('phone') || ''));
    const method = String(form.get('method') || '');
    const file = form.get('receipt');
    if (!isUuid(orderId) || !phone || !['rib', 'cashplus'].includes(method) || !(file instanceof File)) {
      return Response.json({ ok: false, error: 'المرجو إدخال المعلومات وإرفاق الوصل.' }, { status: 400 });
    }
    if (!allowed.has(file.type) || file.size < 1 || file.size > MAX_BYTES) {
      return Response.json({ ok: false, error: 'الملف خاصو يكون JPG أو PNG أو PDF وأقل من 3 ميغابايت.' }, { status: 400 });
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    const validSignature = file.type === 'application/pdf'
      ? bytes.subarray(0, 5).toString('ascii') === '%PDF-'
      : file.type === 'image/png'
        ? bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
        : bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    if (!validSignature) {
      return Response.json({ ok: false, error: 'محتوى الملف لا يطابق نوعه.' }, { status: 400 });
    }
    const db = await openDb();
    const [order] = await db.select({ id: serviceOrders.id, customerPhone: serviceOrders.customerPhone, depositAmount: serviceOrders.depositAmount, depositStatus: serviceOrders.depositStatus, quoteStatus: serviceOrders.quoteStatus, paymentPlan: serviceOrders.paymentPlan })
      .from(serviceOrders).where(eq(serviceOrders.id, orderId)).limit(1);
    if (!order || normalizePhone(order.customerPhone) !== phone) {
      return Response.json({ ok: false, error: 'الطلب غير موجود أو رقم الهاتف غير مطابق.' }, { status: 404 });
    }
    if (order.quoteStatus !== 'accepted' || order.paymentPlan !== 'deposit' || Number(order.depositAmount) <= 0) {
      return Response.json({ ok: false, error: 'خاصك توافق أولاً على الثمن النهائي وتختار العربون.' }, { status: 409 });
    }
    if (order.depositStatus === 'verified') {
      return Response.json({ ok: false, error: 'تم تأكيد العربون لهذا الطلب من قبل.' }, { status: 409 });
    }
    await db.update(serviceOrders).set({
      depositMethod: method as 'rib' | 'cashplus',
      depositStatus: 'under_review',
      depositReceiptData: bytes.toString('base64'),
      depositReceiptMime: file.type,
      depositReceiptName: file.name.slice(0, 180),
      depositSubmittedAt: new Date(),
    }).where(and(eq(serviceOrders.id, orderId), eq(serviceOrders.customerPhone, order.customerPhone)));
    return Response.json({ ok: true, message: 'توصلنا بوصل العربون. غادي تراجعو الإدارة قبل التأكيد.' });
  } catch (error) {
    console.error('Deposit receipt upload failed:', error);
    return Response.json({ ok: false, error: 'تعذر رفع الوصل حالياً.' }, { status: 503 });
  }
}
