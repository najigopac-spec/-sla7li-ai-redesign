
export const dynamic = 'force-dynamic';

import { desc } from 'drizzle-orm';
import { requireStaff } from '@/lib/staff-access';
import { openDb } from '@/lib/db';
import { serviceOrders } from '@/lib/schema';
import { AdminServiceOrderControls } from '@/components/admin-service-order-controls';

const statusLabels: Record<string, string> = {
  new: 'طلب جديد',
  accepted: 'مقبول',
  in_progress: 'قيد الإنجاز',
  completed: 'مكتمل',
  cancelled: 'ملغى',
};

export default async function ServiceOrdersAdminPage() {
  await requireStaff('/admin');

  let orders: (typeof serviceOrders.$inferSelect)[] = [];
  let loadError = false;

  try {
    const db = await openDb();

    orders = await db
      .select()
      .from(serviceOrders)
      .orderBy(desc(serviceOrders.createdAt))
      .limit(200);
  } catch (error) {
    console.error('Admin service orders page failed:', error);
    loadError = true;
  }

  return (
    <section className="stack" dir="rtl">
      <div>
        <h1 className="text-heading-h2">طلبات الخدمات</h1>
        <p className="text-small">
          مراقبة طلبات الزبائن ومراحل تنفيذ الخدمات.
        </p>
      </div>

      {loadError ? (
        <p className="surface notice-error" role="alert">
          تعذّر تحميل طلبات الخدمات. حاول مرة أخرى.
        </p>
      ) : orders.length === 0 ? (
        <p className="surface">مازال ما تسجل حتى طلب خدمة.</p>
      ) : (
        <div className="stack">
          <p className="text-small">
            عدد الطلبات المعروضة: {orders.length}
          </p>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>الزبون</th>
                  <th>الهاتف</th>
                  <th>المدينة</th>
                  <th>وصف الخدمة</th>
                  <th>الحالة</th>
                  <th>الثمن النهائي</th>
                  <th>العربون</th>
                  <th>التاريخ</th>
                  <th>الإجراء</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.customerName}</td>

                    <td>
                      <a href={`tel:${order.customerPhone}`} dir="ltr">
                        {order.customerPhone}
                      </a>
                    </td>

                    <td>{order.city}</td>

                    <td>
                      <span dir="auto">
                        {order.serviceDescription}
                      </span>
                    </td>

                    <td>
                      {statusLabels[order.status] || order.status}
                    </td>
                    <td>{order.quoteAmount ? `${Number(order.quoteAmount).toFixed(2)} درهم` : 'لم يُقترح بعد'} · {({not_proposed:'غير مقترح',pending_customer:'ينتظر موافقة الزبون',accepted:'مقبول',rejected:'مرفوض'} as Record<string,string>)[order.quoteStatus] || order.quoteStatus}</td>
                    <td>
                      {Number(order.depositAmount || 0).toFixed(2)} درهم · {({not_submitted:'لم يرسل',under_review:'قيد المراجعة',verified:'مؤكد',rejected:'مرفوض'} as Record<string,string>)[order.depositStatus] || order.depositStatus}
                      {order.depositMethod ? ` · ${order.depositMethod === 'rib' ? 'RIB' : 'Cash Plus'}` : ''}
                    </td>

                    <td>
                      {new Date(order.createdAt).toLocaleString('ar-MA')}
                    </td>

                    <td>
                      <AdminServiceOrderControls
                        id={order.id}
                        status={order.status}
                        depositStatus={order.depositStatus}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
