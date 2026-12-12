
'use server';

import { revalidatePath } from 'next/cache';
import { and, eq } from 'drizzle-orm';

import { requireStaff } from '@/lib/staff-access';
import { openDb } from '@/lib/db';
import { serviceOrders } from '@/lib/schema';
import { isUuid } from '@/lib/validation/submissions';

const allowedTransitions: Record<string, string[]> = {
  new: ['accepted', 'cancelled'],
  accepted: ['in_progress', 'cancelled'],
  in_progress: ['completed'],
  completed: [],
  cancelled: [],
};

export async function updateServiceOrderStatus(
  orderId: string,
  nextStatus: string
) {
  await requireStaff('/admin/service-orders');

  if (
    !isUuid(orderId) ||
    !['accepted', 'in_progress', 'completed', 'cancelled'].includes(nextStatus)
  ) {
    return { ok: false, error: 'البيانات غير صالحة.' };
  }

  try {
    const db = await openDb();

    const [order] = await db
      .select({
        id: serviceOrders.id,
        status: serviceOrders.status,
        depositStatus: serviceOrders.depositStatus,
        paymentPlan: serviceOrders.paymentPlan,
      })
      .from(serviceOrders)
      .where(eq(serviceOrders.id, orderId))
      .limit(1);

    if (!order) {
      return { ok: false, error: 'الطلب غير موجود.' };
    }

    if (nextStatus === 'in_progress' && order.paymentPlan === 'deposit' && order.depositStatus !== 'verified') {
      return { ok: false, error: 'خاص الإدارة تأكد العربون قبل بداية الخدمة.' };
    }

    if (!allowedTransitions[order.status]?.includes(nextStatus)) {
      return {
        ok: false,
        error: 'تغيير الحالة غير مسموح به.',
      };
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
          eq(serviceOrders.status, order.status)
        )
      )
      .returning({ id: serviceOrders.id });

    if (!updated) {
      return {
        ok: false,
        error: 'تغير الطلب. حدّث الصفحة وحاول مجدداً.',
      };
    }

    revalidatePath('/admin');
    revalidatePath('/admin/service-orders');
    revalidatePath('/craftsman/orders');

    return {
      ok: true,
      message: 'تم تحديث حالة الطلب.',
    };
  } catch (error) {
    console.error('Admin service order update failed:', error);

    return {
      ok: false,
      error: 'تعذر تحديث الطلب حالياً.',
    };
  }
}

export async function updateServiceOrderDeposit(
  orderId: string,
  nextStatus: 'verified' | 'rejected'
) {
  await requireStaff('/admin/service-orders');
  if (!isUuid(orderId) || !['verified', 'rejected'].includes(nextStatus)) {
    return { ok: false, error: 'البيانات غير صالحة.' };
  }
  try {
    const db = await openDb();
    const [updated] = await db.update(serviceOrders).set({
      depositStatus: nextStatus,
      updatedAt: new Date(),
    }).where(and(
      eq(serviceOrders.id, orderId),
      eq(serviceOrders.depositStatus, 'under_review')
    )).returning({ id: serviceOrders.id });
    if (!updated) return { ok: false, error: 'ما كاينش وصل قيد المراجعة لهذا الطلب.' };
    revalidatePath('/admin/service-orders');
    revalidatePath('/craftsman/orders');
    return { ok: true, message: nextStatus === 'verified' ? 'تم تأكيد العربون.' : 'تم رفض الوصل.' };
  } catch (error) {
    console.error('Deposit review failed:', error);
    return { ok: false, error: 'تعذر تحديث حالة العربون.' };
  }
}
