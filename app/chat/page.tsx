
'use client';

import { useCallback, useEffect, useState } from 'react';

type ChatMessage = {
  id: string;
  sender_type: string;
  message: string;
  created_at: string;
};

export default function ChatPage() {
  const [status, setStatus] = useState('كنتحقق من رابط المحادثة...');
  const [ready, setReady] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const loadMessages = useCallback(async () => {
    try {
      const response = await fetch('/api/chat/messages', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store'
      });

      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(result.error || 'تعذر تحميل الرسائل.');
      }

      setMessages(result.messages || []);
      setError('');
    } catch {
      setError('تعذر تحديث الرسائل. حاول مرة أخرى.');
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function verifyLink() {
      const params = new URLSearchParams(
        window.location.hash.slice(1)
      );

      const token = params.get('token');

      if (!token) {
        setStatus('رابط المحادثة غير موجود أو غير صالح.');
        return;
      }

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
          throw new Error(result.error || 'تعذر التحقق من الرابط.');
        }

        if (active) {
          setReady(true);
          setStatus('المحادثة مفتوحة.');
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

  useEffect(() => {
    if (!ready) return;

    loadMessages();

    const timer = window.setInterval(() => {
      loadMessages();
    }, 5000);

    return () => window.clearInterval(timer);
  }, [ready, loadMessages]);

  async function sendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const text = message.trim();

    if (!text || sending) return;

    setSending(true);
    setError('');

    try {
      const response = await fetch('/api/chat/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
        body: JSON.stringify({ message: text })
      });

      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(result.error || 'تعذر إرسال الرسالة.');
      }

      setMessage('');
      await loadMessages();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'تعذر إرسال الرسالة.'
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <main dir="rtl" className="min-h-screen bg-gray-50 px-4 py-8">
      <section className="mx-auto flex min-h-[75vh] max-w-xl flex-col rounded-2xl border bg-white shadow-sm">
        <header className="border-b p-5">
          <h1 className="text-2xl font-bold">محادثة صلّح لي</h1>
          <p className="mt-2 text-sm text-gray-600">{status}</p>
        </header>

        {!ready ? (
          <div className="p-6 text-gray-700">{status}</div>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.length === 0 && (
                <p className="py-10 text-center text-gray-500">
                  مازال ما كايناش رسائل. تقدر تبدا المحادثة دابا.
                </p>
              )}

              {messages.map((item) => {
                const isCustomer = item.sender_type === 'customer';

                return (
                  <div
                    key={item.id}
                    className={`max-w-[85%] rounded-2xl p-3 ${
                      isCustomer
                        ? 'mr-auto bg-blue-100 text-blue-950'
                        : 'ml-auto bg-gray-100 text-gray-900'
                    }`}
                  >
                    <p className="mb-1 text-xs font-bold">
                      {isCustomer ? 'أنت' : 'الصنايعي'}
                    </p>
                    <p className="whitespace-pre-wrap break-words">
                      {item.message}
                    </p>
                    <p className="mt-2 text-left text-xs text-gray-500">
                      {new Date(item.created_at).toLocaleString('ar-MA')}
                    </p>
                  </div>
                );
              })}
            </div>

            {error && (
              <p className="px-4 pb-2 text-sm text-red-600">{error}</p>
            )}

            <form onSubmit={sendMessage} className="flex gap-2 border-t p-4">
              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={3000}
                placeholder="كتب رسالتك هنا..."
                className="min-w-0 flex-1 rounded-xl border px-3 py-3 outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                disabled={sending || !message.trim()}
                className="rounded-xl bg-blue-600 px-5 py-3 font-bold text-white disabled:opacity-50"
              >
                {sending ? '...' : 'إرسال'}
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}
