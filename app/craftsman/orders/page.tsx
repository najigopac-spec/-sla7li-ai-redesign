
'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';

type Order = {
  id: string;
  customerName: string;
  customerPhone: string;
  city: string;
  description: string;
  amount: string;
  platformFee: string;
  craftsmanAmount: string;
  status: string;
  paymentStatus: string;
  createdAt: string;
};

const statusLabels: Record<string, string> = {
  new: 'طلب جديد',
  accepted: 'تم قبول الطلب',
  in_progress: 'قيد الإنجاز',
  completed: 'مكتمل',
  cancelled: 'ملغى',
};

const money = (value: string) =>
  `${Number(value).toFixed(2)} درهم`;

export default function CraftsmanOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/craftsman/service-orders', {
        cache: 'no-store',
      });
      const data = await response.json();

      if (response.status === 401) {
        setError('خاصك تدخل بحساب صنايعي معتمد.');
        return;
      }

      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'تعذر تحميل الطلبات.');
      }

      setOrders(data.orders || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'وقع مشكل أثناء تحميل الطلبات.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  async function updateOrder(orderId: string, status: string) {
    setBusy(orderId);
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

      setMessage(data.message || 'تم تحديث الطلب بنجاح.');
      await loadOrders();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'وقع مشكل أثناء تحديث الطلب.'
      );
    } finally {
      setBusy('');
    }
  }

  return (
    <main dir="rtl" className="mx-auto min-h-screen max-w-5xl p-4 md:p-6">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">طلبات الخدمات</h1>
          <p className="mt-1 text-sm text-gray-500">
            شوف الطلبات ديالك وتابع مراحل الإصلاح.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void loadOrders()}
            disabled={loading}
            className="rounded-lg border px-4 py-2 text-sm"
          >
            تحديث الطلبات
          </button>

          <Link
            href="/craftsman/messages"
            className="rounded-lg border px-4 py-2 text-sm"
          >
            المحادثات
          </Link>
        </div>
      </header>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
          {error.includes('تدخل') && (
            <Link href="/craftsman/login" className="mr-2 font-bold underline">
              تسجيل الدخول
            </Link>
          )}
        </div>
      )}

      {message && (
        <p role="status" className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">
          {message}
        </p>
      )}

      {loading ? (
        <p className="py-12 text-center">كنحمّلو الطلبات...</p>
      ) : orders.length === 0 ? (
        <div className="rounded-xl border p-8 text-center text-gray-500">
          ما عندك حتى طلب خدمة دابا.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article key={order.id} className="rounded-xl border bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                <h2 className="font-bold">
                  طلب خدمة من {order.customerName}
                </h2>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-sm">
                  {statusLabels[order.status] || order.status}
                </span>
              </div>

              <div className="grid gap-3 py-4 text-sm sm:grid-cols-2">
                <p>
                  <strong>الهاتف:</strong>{' '}
                  <a href={`tel:${order.customerPhone}`} dir="ltr" className="underline">
                    {order.customerPhone}
                  </a>
                </p>
                <p><strong>المدينة:</strong> {order.city}</p>
                <p><strong>ثمن الخدمة:</strong> {money(order.amount)}</p>
                <p><strong>عمولة المنصة:</strong> {money(order.platformFee)}</p>
                <p><strong>نصيبك:</strong> {money(order.craftsmanAmount)}</p>
                <p><strong>حالة الدفع:</strong> {order.paymentStatus === 'paid' ? 'مؤدى' : order.paymentStatus === 'refunded' ? 'مسترجع' : 'غير مؤدى'}</p>
                <p className="sm:col-span-2">
                  <strong>وصف الخدمة:</strong>
                  <span className="mt-1 block whitespace-pre-wrap">{order.description}</span>
                </p>
                <p className="text-gray-500 sm:col-span-2">
                  تاريخ الطلب: {new Date(order.createdAt).toLocaleString('ar-MA')}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 border-t pt-3">
                {order.status === 'new' && (
                  <>
                    <button
                      type="button"
                      disabled={busy === order.id}
                      onClick={() => void updateOrder(order.id, 'accepted')}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                    >
                      قبول الطلب
                    </button>
                    <button
                      type="button"
                      disabled={busy === order.id}
                      onClick={() => void updateOrder(order.id, 'cancelled')}
                      className="rounded-lg border border-red-300 px-4 py-2 text-sm text-red-700 disabled:opacity-50"
                    >
                      رفض الطلب
                    </button>
                  </>
                )}

                {order.status === 'accepted' && (
                  <button
                    type="button"
                    disabled={busy === order.id}
                    onClick={() => void updateOrder(order.id, 'in_progress')}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                  >
                    بداية الخدمة
                  </button>
                )}

                {order.status === 'in_progress' && (
                  <button
                    type="button"
                    disabled={busy === order.id}
                    onClick={() => void updateOrder(order.id, 'completed')}
                    className="rounded-lg bg-green-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                  >
                    تأكيد إتمام الخدمة
                  </button>
                )}

                {busy === order.id && (
                  <span className="self-center text-sm text-gray-500">
                    جاري التحديث...
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
