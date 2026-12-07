
'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';

type Conversation = {
  conversation_id: string;
  order_id: string;
  customer_name: string;
  city: string;
  service_description: string;
  order_status: string;
  created_at: string;
  last_message: string | null;
  last_message_at: string | null;
};

type Message = {
  id: string;
  sender_type: string;
  message: string;
  created_at: string;
};

export default function CraftsmanMessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const loadConversations = useCallback(async () => {
    try {
      setError('');

      const response = await fetch('/api/craftsman/conversations', {
        cache: 'no-store'
      });

      const data = await response.json();

      if (response.status === 401) {
        setError('خاصك تسجل الدخول بحساب صنايعي معتمد.');
        setLoading(false);
        return;
      }

      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'تعذر تحميل المحادثات.');
      }

      const items: Conversation[] = data.conversations || [];
      setConversations(items);

      setSelected(current => {
        if (current && items.some(item => item.conversation_id === current)) {
          return current;
        }

        return items[0]?.conversation_id ?? null;
      });
    } catch {
      setError('وقع مشكل أثناء تحميل المحادثات.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMessages = useCallback(async (conversationId: string) => {
    try {
      const response = await fetch(
        `/api/craftsman/conversations/${conversationId}/messages`,
        { cache: 'no-store' }
      );

      const data = await response.json();

      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'تعذر تحميل الرسائل.');
      }

      setMessages(data.messages || []);
    } catch {
      setError('تعذر تحميل رسائل هذه المحادثة.');
    }
  }, []);

  useEffect(() => {
    void loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    setMessages([]);

    if (selected) {
      void loadMessages(selected);
    }
  }, [selected, loadMessages]);

  // تحديث الرسائل تلقائياً كل 5 ثوانٍ
  useEffect(() => {
    if (!selected) return;

    const timer = window.setInterval(() => {
      void loadMessages(selected);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [selected, loadMessages]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const message = draft.trim();

    if (!selected || !message || sending) return;

    setSending(true);
    setError('');

    try {
      const response = await fetch(
        `/api/craftsman/conversations/${selected}/messages`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ message })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'تعذر إرسال الرسالة.');
      }

      setMessages(current => [...current, data.message]);
      setDraft('');
      void loadConversations();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'تعذر إرسال الرسالة.'
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <main dir="rtl" className="mx-auto min-h-screen max-w-6xl p-4 md:p-6">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">محادثات الزبائن</h1>
          <p className="mt-1 text-sm text-gray-500">
            تواصل مع الزبائن أصحاب طلبات الخدمة ديالك.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              void loadConversations();
              if (selected) void loadMessages(selected);
            }}
            className="rounded-lg border px-4 py-2 text-sm"
          >
            تحديث
          </button>

          <Link
            href="/craftsman"
            className="rounded-lg border px-4 py-2 text-sm"
          >
            حسابي
          </Link>
        </div>
      </header>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
          {error.includes('تسجيل الدخول') && (
            <Link
              href="/craftsman/login"
              className="mr-2 font-bold underline"
            >
              تسجيل الدخول
            </Link>
          )}
        </div>
      )}

      {loading ? (
        <p className="py-10 text-center">كنحمّلو المحادثات...</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-[320px_1fr]">
          <aside className="rounded-xl border p-3">
            <h2 className="mb-3 font-bold">
              المحادثات ({conversations.length})
            </h2>

            {conversations.length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-500">
                ما عندك حتى محادثة دابا.
              </p>
            ) : (
              <div className="space-y-2">
                {conversations.map(item => (
                  <button
                    key={item.conversation_id}
                    type="button"
                    onClick={() => setSelected(item.conversation_id)}
                    className={`w-full rounded-lg border p-3 text-right ${
                      selected === item.conversation_id
                        ? 'border-blue-500 bg-blue-50'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="font-semibold">
                      {item.customer_name}
                    </div>
                    <div className="mt-1 text-xs text-gray-500">
                      {item.city}
                    </div>
                    <div className="mt-2 line-clamp-2 text-sm text-gray-600">
                      {item.last_message || item.service_description}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </aside>

          <section className="flex min-h-[500px] flex-col rounded-xl border">
            {!selected ? (
              <div className="flex flex-1 items-center justify-center p-6 text-gray-500">
                اختار محادثة باش تشوف الرسائل.
              </div>
            ) : (
              <>
                <div className="border-b p-4">
                  <h2 className="font-bold">
                    {conversations.find(
                      item => item.conversation_id === selected
                    )?.customer_name || 'محادثة الزبون'}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    {conversations.find(
                      item => item.conversation_id === selected
                    )?.service_description}
                  </p>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto p-4">
                  {messages.length === 0 ? (
                    <p className="py-8 text-center text-sm text-gray-500">
                      ما كايناش رسائل. تقدر تبدا المحادثة.
                    </p>
                  ) : (
                    messages.map(message => (
                      <div
                        key={message.id}
                        className={`max-w-[85%] rounded-xl p-3 text-sm ${
                          message.sender_type === 'craftsman'
                            ? 'mr-auto bg-blue-100'
                            : 'ml-auto bg-gray-100'
                        }`}
                      >
                        <p className="mb-1 text-xs font-semibold text-gray-500">
                          {message.sender_type === 'craftsman'
                            ? 'أنت'
                            : message.sender_type === 'admin'
                              ? 'الإدارة'
                              : 'الزبون'}
                        </p>
                        <p className="whitespace-pre-wrap break-words">
                          {message.message}
                        </p>
                        <p className="mt-2 text-left text-[10px] text-gray-500">
                          {new Date(message.created_at).toLocaleString('ar-MA')}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={sendMessage} className="flex gap-2 border-t p-3">
                  <input
                    value={draft}
                    onChange={event => setDraft(event.target.value)}
                    maxLength={3000}
                    placeholder="كتب رسالتك للزبون..."
                    className="min-w-0 flex-1 rounded-lg border px-3 py-3 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim() || sending}
                    className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white disabled:opacity-50"
                  >
                    {sending ? '...' : 'إرسال'}
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
