
import { and, desc, eq } from 'drizzle-orm';
import { openDb } from '@/lib/db';
import { serviceOrders } from '@/lib/schema';
import { getAuthenticatedCraftsman } from '@/lib/craftsman-session';
import { isUuid } from '@/lib/validation/submissions';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const allowedTransitions: Record<string, string[]> = {
  new: ['accepted', 'cancelled'],
  accepted: ['in_progress', 'cancelled'],
  in_progress: ['completed'],
  completed: [],
  cancelled: [],
};

const labels: Record<string, string> = {
  new: 'طلب جديد',
  accepted: 'تم قبول الطلب',
  in_progress: 'الخدمة قيد الإنجاز',
  completed: 'اكتملت الخدمة',
  cancelled: 'تم إلغاء الطلب',
};

export async function GET() {
  try {
    const craftsman = await getAuthenticatedCraftsman();

    if (!craftsman) {
      return Response.json(
        { ok: false, error: 'خاصك تدخل بحساب صنايعي معتمد.' },
        { status: 401 }
      );
    }

    const db = await openDb();

    const orders = await db
      .select({
        id: serviceOrders.id,
        customerName: serviceOrders.customerName,
        customerPhone: serviceOrders.customerPhone,
        city: serviceOrders.city,
        description: serviceOrders.serviceDescription,
        amount: serviceOrders.serviceAmount,
        platformFee: serviceOrders.platformFeeAmount,
        craftsmanAmount: serviceOrders.craftsmanAmount,
        status: serviceOrders.status,
        paymentStatus: serviceOrders.paymentStatus,
        depositAmount: serviceOrders.depositAmount,
        depositStatus: serviceOrders.depositStatus,
        depositMethod: serviceOrders.depositMethod,
        quoteAmount: serviceOrders.quoteAmount,
        quoteStatus: serviceOrders.quoteStatus,
        quoteMessage: serviceOrders.quoteMessage,
        paymentPlan: serviceOrders.paymentPlan,
        createdAt: serviceOrders.createdAt,
      })
      .from(serviceOrders)
      .where(eq(serviceOrders.craftsmanId, craftsman.id))
      .orderBy(desc(serviceOrders.createdAt))
      .limit(100);

    return Response.json({ ok: true, orders });
  } catch (error) {
    console.error('Craftsman service orders GET failed:', error);

    return Response.json(
      { ok: false, error: 'تعذر تحميل الطلبات حالياً.' },
      { status: 503 }
    );
  }
}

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
    const orderId =
      typeof body?.orderId === 'string' ? body.orderId : '';
    const nextStatus =
      typeof body?.status === 'string' ? body.status : '';

    if (
      !isUuid(orderId) ||
      !['accepted', 'in_progress', 'completed', 'cancelled'].includes(nextStatus)
    ) {
      return Response.json(
        { ok: false, error: 'البيانات المرسلة غير صالحة.' },
        { status: 400 }
      );
    }

    const db = await openDb();

    const [order] = await db
      .select({
        id: serviceOrders.id,
        status: serviceOrders.status,
        depositStatus: serviceOrders.depositStatus,
        paymentPlan: serviceOrders.paymentPlan,
      })
      .from(serviceOrders)
      .where(
        and(
          eq(serviceOrders.id, orderId),
          eq(serviceOrders.craftsmanId, craftsman.id)
        )
      )
      .limit(1);

    if (!order) {
      return Response.json(
        { ok: false, error: 'الطلب غير موجود أو لا يخص حسابك.' },
        { status: 404 }
      );
    }

    if (nextStatus === 'in_progress' && order.paymentPlan === 'deposit' && order.depositStatus !== 'verified') {
      return Response.json({ ok: false, error: 'خاص الإدارة تأكد العربون قبل بداية الخدمة.' }, { status: 409 });
    }

    if (!allowedTransitions[order.status]?.includes(nextStatus)) {
      return Response.json(
        { ok: false, error: 'ما يمكنش تغيير حالة الطلب بهاد الطريقة.' },
        { status: 409 }
      );
    }

    const [updated] = await db
      .update(serviceOrders)
      .set({
        status: nextStatus as
          | 'accepted'
          | 'in_progress'
          | 'completed'
          | 'cancelled',
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(serviceOrders.id, orderId),
          eq(serviceOrders.craftsmanId, craftsman.id),
          eq(serviceOrders.status, order.status)
        )
      )
      .returning({
        id: serviceOrders.id,
        status: serviceOrders.status,
      });

    if (!updated) {
      return Response.json(
        {
          ok: false,
          error: 'تبدلات حالة الطلب. حدّث الصفحة وحاول مجدداً.',
        },
        { status: 409 }
      );
    }

    return Response.json({
      ok: true,
      order: updated,
      message: labels[updated.status] || 'تم تحديث الطلب.',
    });
  } catch (error) {
    console.error('Craftsman service orders PATCH failed:', error);

    return Response.json(
      { ok: false, error: 'تعذر تحديث الطلب حالياً.' },
      { status: 503 }
    );
  }
}
