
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
  craftsmanAmount: string | number;
  depositAmount: string | number;
  depositStatus: string;
  depositMethod: string | null;
  quoteAmount: string | number | null;
  quoteStatus: string;
  quoteMessage: string | null;
  paymentPlan: string;
  status: string;
  createdAt: string;
};

const statusLabels: Record<string, string> = {
  new: 'طلب جديد',
  accepted: 'مقبول',
  in_progress: 'قيد الإنجاز',
  completed: 'مكتمل',
  cancelled: 'ملغى',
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
    { status: 'completed', label: 'تأكيد إتمام الخدمة' },
  ],
};

function money(value: string | number) {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? `${amount.toFixed(2)} درهم`
    : 'غير محدد';
}

export default function CraftsmanOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [quoteAmounts, setQuoteAmounts] = useState<Record<string, string>>({});
  const [quoteMessages, setQuoteMessages] = useState<Record<string, string>>({});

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

  async function submitQuote(orderId: string) {
    setPendingId(orderId); setError(''); setMessage('');
    try {
      const response = await fetch('/api/craftsman/service-orders/quote', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, amount: quoteAmounts[orderId] || '', message: quoteMessages[orderId] || '' })
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error || 'تعذر إرسال الثمن.');
      setMessage(data.message || 'تم إرسال الثمن للزبون.'); await loadOrders();
    } catch (err) { setError(err instanceof Error ? err.message : 'تعذر إرسال الثمن.'); }
    finally { setPendingId(''); }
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
          <Link href="/craftsman/notifications" className="site-button">
            الإشعارات
          </Link>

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
                <strong>الثمن التقديري الأولي:</strong>{' '}
                {money(order.amount)}
              </p>
              <p><strong>العربون:</strong> {money(order.depositAmount)} · {({not_submitted:'لم يرسل الوصل',under_review:'الوصل قيد المراجعة',verified:'تم التأكيد',rejected:'الوصل مرفوض'} as Record<string,string>)[order.depositStatus] || order.depositStatus}</p>
              <p><strong>عرض الثمن:</strong> {order.quoteStatus === 'pending_customer' ? 'في انتظار موافقة الزبون' : order.quoteStatus === 'accepted' ? 'وافق الزبون' : order.quoteStatus === 'rejected' ? 'رفض الزبون' : 'لم يتم اقتراح ثمن بعد'}</p>
              {order.quoteAmount && <p><strong>الثمن المقترح:</strong> {money(order.quoteAmount)}</p>}
              {order.quoteMessage && <p><strong>ملاحظة:</strong> {order.quoteMessage}</p>}
              {order.quoteStatus !== 'accepted' && order.status !== 'cancelled' && order.status !== 'completed' && (
                <div className="surface stack">
                  <h3 className="font-bold">إرسال الثمن النهائي للزبون</h3>
                  <label className="field">الثمن النهائي بالدرهم
                    <input type="number" min="1" step="0.01" value={quoteAmounts[order.id] || ''} onChange={e => setQuoteAmounts(old => ({ ...old, [order.id]: e.target.value }))} placeholder="مثال: 500" />
                  </label>
                  <label className="field">ملاحظة للزبون (اختياري)
                    <textarea maxLength={500} value={quoteMessages[order.id] || ''} onChange={e => setQuoteMessages(old => ({ ...old, [order.id]: e.target.value }))} />
                  </label>
                  <button type="button" className="site-button" disabled={pendingId === order.id || !(Number(quoteAmounts[order.id]) >= 1)} onClick={() => void submitQuote(order.id)}>{pendingId === order.id ? 'جارٍ الإرسال...' : 'إرسال الثمن للموافقة'}</button>
                </div>
              )}

              <p className="text-small">
                {new Date(order.createdAt).toLocaleString('ar-MA')}
              </p>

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
