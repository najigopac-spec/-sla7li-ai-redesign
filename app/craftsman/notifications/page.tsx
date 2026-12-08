

'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';

type Notification = {
  id: string;
  title: string;
  message: string;
  service_order_id: string;
  read_at: string | null;
  created_at: string;
};

export default function CraftsmanNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadNotifications = useCallback(async () => {
    try {
      setError('');

      const response = await fetch('/api/craftsman/notifications', {
        cache: 'no-store'
      });

      const data = await response.json();

      if (response.status === 401) {
        window.location.href = '/craftsman/login';
        return;
      }

      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'تعذر تحميل الإشعارات.');
      }

      setNotifications(data.notifications || []);
      setUnreadCount(Number(data.unreadCount || 0));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'وقع مشكل أثناء تحميل الإشعارات.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  async function markAsRead(notificationId: string) {
    if (pendingId) return;

    setPendingId(notificationId);
    setError('');
    setMessage('');

    try {
      const response = await fetch('/api/craftsman/notifications', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ notificationId })
      });

      const data = await response.json();

      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'تعذر تحديث الإشعار.');
      }

      setNotifications(current =>
        current.map(item =>
          item.id === notificationId
            ? { ...item, read_at: new Date().toISOString() }
            : item
        )
      );

      setUnreadCount(current => Math.max(0, current - 1));
      setMessage('تم تعليم الإشعار بأنه تقرى.');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'تعذر تحديث الإشعار.'
      );
    } finally {
      setPendingId('');
    }
  }

  return (
    <main dir="rtl" className="site-container site-page stack">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-heading-h2">الإشعارات</h1>
          <p className="text-small">
            عندك {unreadCount} إشعار مازال ما تقراش.
          </p>
        </div>

        <div className="button-row">
          <button
            type="button"
            onClick={() => void loadNotifications()}
            disabled={loading}
            className="site-button"
          >
            تحديث
          </button>

          <Link href="/craftsman/orders" className="site-button">
            طلبات الخدمات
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
        <p className="surface">كنحمّلو الإشعارات...</p>
      ) : notifications.length === 0 ? (
        <div className="surface text-center">
          <h2 className="font-bold">ما عندك حتى إشعار دابا</h2>
          <p className="mt-2 text-small">
            ملي يوصلك طلب خدمة جديد، غادي تلقى الإشعار هنا.
          </p>
        </div>
      ) : (
        <div className="stack">
          {notifications.map(notification => (
            <article
              key={notification.id}
              className={`surface stack ${
                notification.read_at
                  ? ''
                  : 'border-r-4 border-blue-500'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold">{notification.title}</h2>
                <span className="text-small">
                  {notification.read_at ? 'مقروء' : 'جديد'}
                </span>
              </div>

              <p>{notification.message}</p>

              <p className="text-small">
                {new Date(notification.created_at).toLocaleString('ar-MA')}
              </p>

              {!notification.read_at && (
                <div className="button-row">
                  <button
                    type="button"
                    className="site-button"
                    disabled={pendingId === notification.id}
                    onClick={() => void markAsRead(notification.id)}
                  >
                    {pendingId === notification.id
                      ? 'جارٍ التحديث...'
                      : 'تعليم كمقروء'}
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
