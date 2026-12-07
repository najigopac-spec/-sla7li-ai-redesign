
'use client';

import { useState, type FormEvent } from 'react';
import { cities } from '@/lib/constants';

type Props = {
  craftsmanId: string;
  defaultCity: string;
};

export function ServiceOrderForm({
  craftsmanId,
  defaultCity
}: Props) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState(
    cities.includes(defaultCity as typeof cities[number])
      ? defaultCity
      : ''
  );
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [chatUrl, setChatUrl] = useState('');
  const [token, setToken] = useState(() => crypto.randomUUID());

  const fee = Number(amount) * 0.10;
  const craftsmanAmount = Number(amount) - fee;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    setChatUrl('');
    setLoading(true);

    try {
      const response = await fetch('/api/public/service-orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          craftsmanId,
          customerName: name,
          customerPhone: phone,
          city,
          serviceDescription: description,
          serviceAmount: amount,
          submissionToken: token,
          website: ''
        })
      });

      const data = await response.json();

      if (!response.ok || !data.ok) {
        setMessage(data.error || 'وقع مشكل، عاود المحاولة.');
        return;
      }

      setMessage(data.message || 'تم إرسال طلبك بنجاح.');

      if (typeof data.customerChatUrl === 'string') {
        setChatUrl(data.customerChatUrl);
      }

      setName('');
      setPhone('');
      setDescription('');
      setAmount('');
      setToken(crypto.randomUUID());
    } catch {
      setMessage('تعذر الاتصال، حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="surface stack">
      <h2 className="text-heading-h2">طلب الخدمة</h2>

      <form onSubmit={handleSubmit} className="stack">
        <label className="field">
          الاسم الكامل
          <input
            required
            maxLength={80}
            value={name}
            onChange={e => setName(e.target.value)}
            autoComplete="name"
          />
        </label>

        <label className="field">
          رقم الهاتف
          <input
            required
            type="tel"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            autoComplete="tel"
            placeholder="06XXXXXXXX"
          />
        </label>

        <label className="field">
          المدينة
          <select
            required
            value={city}
            onChange={e => setCity(e.target.value)}
          >
            <option value="">اختار المدينة</option>
            {cities.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          وصف الخدمة
          <textarea
            required
            maxLength={800}
            rows={4}
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="شرح لينا شنو الخدمة اللي محتاج..."
          />
        </label>

        <label className="field">
          ثمن الخدمة بالدرهم
          <input
            required
            type="number"
            min="0.01"
            max="9999999999"
            step="0.01"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            placeholder="مثال: 500"
          />
        </label>

        {Number(amount) > 0 && Number.isFinite(Number(amount)) && (
          <div className="surface stack">
            <p>ثمن الخدمة: {Number(amount).toFixed(2)} درهم</p>
            <p>عمولة المنصة 10%: {fee.toFixed(2)} درهم</p>
            <p>نصيب الصنايعي 90%: {craftsmanAmount.toFixed(2)} درهم</p>
          </div>
        )}

        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          style={{
            position: 'absolute',
            width: 1,
            height: 1,
            overflow: 'hidden',
            clip: 'rect(0,0,0,0)'
          }}
          defaultValue=""
        />

        {message && (
          <p role="status" aria-live="polite">
            {message}
          </p>
        )}

        {chatUrl && (
          <div className="surface stack">
            <h3 className="font-bold">رابط المحادثة السرّي ديالك</h3>
            <p>
              احتافظ بهذا الرابط، غادي تحتاجو باش ترجع للمحادثة مع الصنايعي.
              ما تشاركو مع حتى واحد.
            </p>
            <a
              href={chatUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold underline"
            >
              افتح المحادثة
            </a>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(chatUrl);
                setMessage('تم نسخ رابط المحادثة.');
              }}
            >
              نسخ رابط المحادثة
            </button>
          </div>
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'جاري الإرسال...' : 'أرسل طلب الخدمة'}
        </button>
      </form>
    </section>
  );
}
