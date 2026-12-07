'use client';

import { useEffect, useState } from 'react';

export default function ChatPage() {
  const [status, setStatus] = useState(
    'كنتحقق من رابط المحادثة...'
  );

  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    async function verifyLink() {
      const params = new URLSearchParams(
        window.location.hash.slice(1)
      );

      const token = params.get('token');

      if (!token) {
        if (active) {
          setStatus('رابط المحادثة غير موجود أو غير صالح.');
        }
        return;
      }

      // إزالة التوكن من شريط العنوان مباشرة
      window.history.replaceState(
        null,
        '',
        window.location.pathname
      );

      try {
        const response = await fetch('/api/chat/session', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'same-origin',
          body: JSON.stringify({ token })
        });

        const result = await response.json();

        if (!response.ok || !result.ok) {
          throw new Error(
            result.error || 'تعذر التحقق من الرابط.'
          );
        }

        if (active) {
          setReady(true);
          setStatus('تم التحقق بنجاح.');
        }
      } catch {
        if (active) {
          setStatus('تعذر فتح المحادثة. تحقق من الرابط وحاول مجدداً.');
        }
      }
    }

    verifyLink();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-gray-50 px-4 py-12"
    >
      <section className="mx-auto max-w-xl rounded-2xl border bg-white p-6 shadow-sm">
        <h1 className="mb-4 text-2xl font-bold">
          محادثة صلّح لي
        </h1>

        <p className="text-gray-700">
          {status}
        </p>

        {ready && (
          <div className="mt-6 rounded-xl bg-green-50 p-4 text-green-800">
            تم تأكيد رابطك السري بنجاح.
            <p className="mt-2 text-sm">
              واجهة تبادل الرسائل غادي نكملو ربطها فالخطوة المقبلة.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
