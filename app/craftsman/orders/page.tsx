
'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';

type Order = {
  id: string;
  customerName: string;
  customerPhone: string;
  city: string;
  description: string;
  amount: string | number;
  platformFee: string | number;
  craftsmanAmount: string | number;
  status: string;
  paymentStatus: string;
  createdAt: string;
};

const statusLabels: Record<string, string> = {
  new: 'طلب جديد',
  accepted: 'مقبول',
  in_progress: 'قيد الإنجاز',
  completed: 'مكتمل',
  cancelled: 'ملغى',
};

const paymentLabels: Record<string, string> = {
  unpaid: 'غير مؤدى',
  paid: 'مؤدى',
  refunded: 'مسترجع',
};

const actions: Record<string, { status: string; label: string }[]> = {
  new: [
    { status: 'accepted', label: 'قبول الطلب' },
    { status: 'cancelled', label: 'رفض الطلب' },
  ],
  accepted: [
    { status: 'in_progress', label: 'بداية الخدمة' },
    { status: 'cancelled', label: 'إلغاء الطلب' },
  ],
  in_progress: [
    { status: 'completed', label: 'تأكيد الإتمام' },
  ],
};

function money(value: string | number) {
  return `${Number(value).toFixed(2)} درهم`;
}

export default function CraftsmanOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadOrders = useCallback(async () => {
    try {
      setError('');

      const response = await fetch('/api/craftsman/service-orders', {
        cache: 'no-store',
      });

      const data = await response.json();

      if (response.status === 401) {
        window.location.href = '/craftsman/login';
        return;
      }

      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'تعذر تحميل الطلبات.');
      }

      setOrders(data.orders || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'تعذر تحميل الطلبات حالياً.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  async function updateOrder(orderId: string, status: string) {
    setPendingId(orderId);
    setError('');
    setMessage('');

    try {
      const response = await fetch('/api/craftsman/service-orders', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ orderId, status }),
      });

      const data = await response.json();

      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'تعذر تحديث الطلب.');
      }

      setMessage(data.message || 'تم تحديث الطلب.');
      await loadOrders();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'تعذر تحديث الطلب.'
      );
    } finally {
      setPendingId('');
    }
  }

  return (
    <main dir="rtl" className="site-container site-page stack">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-heading-h2">طلبات الخدمات</h1>
          <p className="text-small">
            تابع طلبات الزبائن وحالة كل خدمة.
          </p>
        </div>

        <div className="button-row">
          <button
            type="button"
            onClick={() => void loadOrders()}
            className="site-button"
            disabled={loading}
          >
            تحديث الطلبات
          </button>

          <Link href="/craftsman/messages" className="site-button">
            محادثات الزبائن
          </Link>
        </div>
      </header>

      {error && (
        <p role="alert" className="surface notice-error">
          {error}
        </p>
      )}

      {message && (
        <p role="status" className="surface">
          {message}
        </p>
      )}

      {loading ? (
        <p className="surface">كنحمّلو الطلبات...</p>
      ) : orders.length === 0 ? (
        <p className="surface">
          ما عندك حتى طلب خدمة حالياً.
        </p>
      ) : (
        <div className="stack">
          {orders.map((order) => (
            <article key={order.id} className="surface stack">
              <div className="flex flex-wrap justify-between gap-2">
                <h2 className="font-bold">
                  {order.customerName}
                </h2>
                <span className="text-small">
                  {statusLabels[order.status] || order.status}
                </span>
              </div>

              <p>
                <strong>الخدمة:</strong> {order.description}
              </p>

              <p>
                <strong>المدينة:</strong> {order.city}
              </p>

              <p>
                <strong>الهاتف:</strong>{' '}
                <a href={`tel:${order.customerPhone}`} dir="ltr">
                  {order.customerPhone}
                </a>
              </p>

              <p>
                <strong>ثمن الخدمة:</strong> {money(order.amount)}
              </p>

              <p>
                <strong>نصيبك:</strong> {money(order.craftsmanAmount)}
              </p>

              <p>
                <strong>حالة الدفع:</strong>{' '}
                {paymentLabels[order.paymentStatus] || order.paymentStatus}
              </p>

              <p className="text-small">
                {new Date(order.createdAt).toLocaleString('ar-MA')}
              </p>

              {order.status === 'accepted' &&
                order.paymentStatus !== 'paid' && (
                  <p className="text-small" role="status">
                    بداية الخدمة متاحة بعد تأكيد أداء الدفعة المطلوبة.
                  </p>
                )}

              <div className="button-row">
                {(actions[order.status] || []).map((action) => (
                  <button
                    key={action.status}
                    type="button"
                    disabled={pendingId === order.id}
                    onClick={() =>
                      void updateOrder(order.id, action.status)
                    }
                    className="site-button"
                  >
                    {pendingId === order.id
                      ? 'جارٍ التحديث...'
                      : action.label}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
