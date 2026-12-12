
'use client';

import { useCallback, useEffect, useState } from 'react';

type ChatOrder = { id: string; customer_phone: string; quote_amount: string | null; quote_status: string; quote_message: string | null; deposit_amount: string; deposit_status: string; deposit_method: string | null; payment_plan: string };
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
  const [order, setOrder] = useState<ChatOrder | null>(null);
  const [paymentDetails, setPaymentDetails] = useState({ rib: '', cashPlusPhone: '', accountName: '' });
  const [paymentPlan, setPaymentPlan] = useState<'deposit' | 'after_service'>('deposit');
  const [receipt, setReceipt] = useState<File | null>(null);
  const [receiptMessage, setReceiptMessage] = useState('');
  const [quoteBusy, setQuoteBusy] = useState(false);
  const [depositMethod, setDepositMethod] = useState<'rib' | 'cashplus'>('rib');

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
      setOrder(result.order || null);
      setPaymentDetails(result.paymentDetails || { rib: '', cashPlusPhone: '', accountName: '' });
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

  async function acceptQuote() {
    if (!order) return;
    setQuoteBusy(true); setError('');
    try {
      const response = await fetch('/api/public/service-orders/quote/accept', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
        body: JSON.stringify({ orderId: order.id, paymentPlan })
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || 'تعذر قبول الثمن.');
      await loadMessages(); setStatus(result.message || 'تم قبول الثمن.');
    } catch (err) { setError(err instanceof Error ? err.message : 'تعذر قبول الثمن.'); }
    finally { setQuoteBusy(false); }
  }

  async function uploadReceipt() {
    if (!order || !receipt) return;
    setQuoteBusy(true); setReceiptMessage('');
    try {
      const form = new FormData(); form.set('orderId', order.id); form.set('phone', order.customer_phone);
      form.set('method', depositMethod); form.set('receipt', receipt);
      const response = await fetch('/api/public/service-orders/receipt', { method: 'POST', credentials: 'same-origin', body: form });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || 'تعذر رفع الوصل.');
      setReceipt(null); setReceiptMessage(result.message || 'تم رفع الوصل.'); await loadMessages();
    } catch (err) { setReceiptMessage(err instanceof Error ? err.message : 'تعذر رفع الوصل.'); }
    finally { setQuoteBusy(false); }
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
            {order && order.quote_status === 'pending_customer' && order.quote_amount && (
              <div className="m-4 rounded-xl border border-blue-200 bg-blue-50 p-4 text-gray-900">
                <h2 className="font-bold">عرض الثمن النهائي من الصنايعي</h2>
                <p className="my-2 text-xl font-bold">{Number(order.quote_amount).toFixed(2)} درهم</p>
                {order.quote_message && <p className="mb-3 whitespace-pre-wrap">{order.quote_message}</p>}
                <label className="mb-3 block">طريقة الأداء
                  <select className="mt-1 block w-full rounded-lg border p-2" value={paymentPlan} onChange={e => setPaymentPlan(e.target.value as 'deposit' | 'after_service')}>
                    <option value="deposit">أداء عربون 10% قبل بداية الخدمة</option>
                    <option value="after_service">الأداء بعد إتمام الخدمة</option>
                  </select>
                </label>
                <button type="button" disabled={quoteBusy} onClick={() => void acceptQuote()} className="rounded-lg bg-blue-700 px-4 py-2 font-bold text-white">{quoteBusy ? 'جارٍ التأكيد...' : 'أوافق على الثمن وطريقة الأداء'}</button>
              </div>
            )}
            {order && order.quote_status === 'accepted' && order.payment_plan === 'deposit' && (
              <div className="m-4 rounded-xl border bg-white p-4 text-gray-900">
                <h2 className="font-bold">العربون المتفق عليه (10%)</h2>
                <p className="my-2 text-xl font-bold">{Number(order.deposit_amount).toFixed(2)} درهم</p>
                {order.deposit_status === 'verified' ? <p>الإدارة أكدت التوصل بالعربون.</p> : order.deposit_status === 'under_review' ? <p>وصل الأداء قيد مراجعة الإدارة.</p> : <>
                  {paymentDetails.accountName && <p>اسم المستفيد: {paymentDetails.accountName}</p>}
                  <p>RIB: <b dir="ltr">{paymentDetails.rib || 'الإدارة لم تضف RIB بعد'}</b></p>
                  <p>Cash Plus: <b dir="ltr">{paymentDetails.cashPlusPhone || 'الإدارة لم تضف الرقم بعد'}</b></p>
                  <label className="mt-3 block">طريقة الأداء
                    <select className="mt-1 block w-full rounded-lg border p-2" value={depositMethod} onChange={e => setDepositMethod(e.target.value as 'rib' | 'cashplus')}><option value="rib">RIB</option><option value="cashplus">Cash Plus</option></select>
                  </label>
                  <label className="mt-3 block">رفع وصل الأداء (JPG / PNG / PDF حتى 3MB)
                    <input className="mt-1 block w-full" type="file" accept="image/jpeg,image/png,application/pdf" onChange={e => setReceipt(e.target.files?.[0] || null)} />
                  </label>
                  <button type="button" disabled={!receipt || quoteBusy} onClick={() => void uploadReceipt()} className="mt-3 rounded-lg bg-blue-700 px-4 py-2 font-bold text-white">إرسال الوصل</button>
                  {receiptMessage && <p role="status" className="mt-2">{receiptMessage}</p>}
                </>}
                <p className="mt-2 text-xs text-gray-600">لا يبدأ الصنايعي الخدمة حتى تؤكد الإدارة التوصل بالعربون.</p>
              </div>
            )}
            {order && order.quote_status === 'accepted' && order.payment_plan === 'after_service' && <p className="mx-4 rounded-xl bg-green-50 p-3 text-sm text-gray-800">وافقت على الأداء بعد إتمام الخدمة. احتافظ بالمحادثة لتتبع الطلب.</p>}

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
