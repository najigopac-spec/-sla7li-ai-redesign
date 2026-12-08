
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
        paymentStatus: serviceOrders.paymentStatus,
      })
      .from(serviceOrders)
      .where(eq(serviceOrders.id, orderId))
      .limit(1);

    if (!order) {
      return { ok: false, error: 'الطلب غير موجود.' };
    }

    if (!allowedTransitions[order.status]?.includes(nextStatus)) {
      return {
        ok: false,
        error: 'تغيير الحالة غير مسموح به.',
      };
    }

    if (
      nextStatus === 'in_progress' &&
      order.paymentStatus !== 'paid'
    ) {
      return {
        ok: false,
        error: 'لا يمكن بدء الخدمة قبل تأكيد الدفع.',
      };
    }

    const conditions = [
      eq(serviceOrders.id, orderId),
      eq(serviceOrders.status, order.status),
    ];

    if (nextStatus === 'in_progress') {
      conditions.push(eq(serviceOrders.paymentStatus, 'paid'));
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
      .where(and(...conditions))
      .returning({ id: serviceOrders.id });

    if (!updated) {
      return {
        ok: false,
        error: 'تغير الطلب أو حالة الدفع. حدّث الصفحة وحاول مجدداً.',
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
