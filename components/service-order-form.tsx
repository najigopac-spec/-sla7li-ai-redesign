
'use client';

import { useState, type FormEvent } from 'react';
import { cities } from '@/lib/constants';
import { serviceCatalog } from '@/lib/service-catalog';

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
  const [cityOther, setCityOther] = useState('');
  const [description, setDescription] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [chatUrl, setChatUrl] = useState('');
  const [orderId, setOrderId] = useState('');
  const [orderPhone, setOrderPhone] = useState('');
  const [depositAmount, setDepositAmount] = useState('');
  const [paymentDetails, setPaymentDetails] = useState<{rib:string;cashPlusPhone:string;accountName:string}>({rib:'',cashPlusPhone:'',accountName:''});
  const [depositMethod, setDepositMethod] = useState<'rib'|'cashplus'>('rib');
  const [receipt, setReceipt] = useState<File | null>(null);
  const [receiptMessage, setReceiptMessage] = useState('');
  const [receiptLoading, setReceiptLoading] = useState(false);
  const [token, setToken] = useState(() => crypto.randomUUID());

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
          city: city === 'مدينة أخرى' ? cityOther.trim() : city,
          serviceDescription: `${serviceType ? `نوع الخدمة: ${serviceType}\n` : ''}${description}`, 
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
      if (typeof data.orderId === 'string') { setOrderId(data.orderId); setOrderPhone(phone); }
      if (typeof data.depositAmount === 'string') setDepositAmount(data.depositAmount);
      if (data.paymentDetails && typeof data.paymentDetails === 'object') setPaymentDetails(data.paymentDetails);

      setName('');
      setPhone('');
      setDescription('');
      setServiceType('');
      setAmount('');
      setToken(crypto.randomUUID());
    } catch {
      setMessage('تعذر الاتصال، حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  }


  async function uploadReceipt() {
    if (!receipt || !orderId) return;
    setReceiptLoading(true); setReceiptMessage('');
    try {
      const form = new FormData();
      form.set('orderId', orderId); form.set('phone', orderPhone);
      form.set('method', depositMethod); form.set('receipt', receipt);
      const response = await fetch('/api/public/service-orders/receipt', { method: 'POST', body: form });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error || 'تعذر رفع الوصل.');
      setReceiptMessage(data.message || 'توصلنا بالوصل.'); setReceipt(null);
    } catch (error) {
      setReceiptMessage(error instanceof Error ? error.message : 'تعذر رفع الوصل.');
    } finally { setReceiptLoading(false); }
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
          نوع الخدمة (1000 اختيار)
          <input list="sla7li-service-catalog" required value={serviceType} onChange={e => setServiceType(e.target.value)} placeholder="كتب اسم الجهاز أو اختار نوع الإصلاح" />
          <datalist id="sla7li-service-catalog">
            {serviceCatalog.map(item => <option key={item} value={item} />)}
          </datalist>
        </label>

        {city === 'مدينة أخرى' && (
          <label className="field">اسم المدينة أو الجماعة
            <input required maxLength={80} value={cityOther} onChange={e => setCityOther(e.target.value)} placeholder="كتب اسم المدينة" />
          </label>
        )}

        <label className="field">
          وصف الخدمة
          <textarea
            required
            maxLength={700}
            rows={4}
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="شرح لينا شنو الخدمة اللي محتاج..."
          />
        </label>

        <label className="field">
          الثمن التقديري للخدمة بالدرهم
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

        {message && (
          <p role="status" aria-live="polite">
            {message}
          </p>
        )}

        {orderId && (
          <div className="surface stack" aria-live="polite">
            <h3 className="font-bold">أداء العربون وإرسال الوصل</h3>
            <p>العربون المطلوب حالياً: <strong>{depositAmount || '—'} درهم</strong>. نسبة العربون الافتراضية 20% ويمكن تعديلها من إعدادات المنصة.</p>
            {paymentDetails.accountName && <p>اسم المستفيد: <strong>{paymentDetails.accountName}</strong></p>}
            <p>RIB: <strong dir="ltr">{paymentDetails.rib || 'خاص الإدارة تضيف RIB في إعدادات Vercel'}</strong></p>
            <p>Cash Plus: <strong dir="ltr">{paymentDetails.cashPlusPhone || 'خاص الإدارة تضيف الرقم في إعدادات Vercel'}</strong></p>
            <label className="field">طريقة الأداء
              <select value={depositMethod} onChange={e => setDepositMethod(e.target.value as 'rib'|'cashplus')}>
                <option value="rib">تحويل بنكي RIB</option><option value="cashplus">Cash Plus</option>
              </select>
            </label>
            <label className="field">رقم الهاتف المستعمل في الطلب
              <input value={orderPhone} readOnly dir="ltr" />
            </label>
            <label className="field">وصل الأداء (JPG أو PNG أو PDF، حتى 3MB)
              <input type="file" accept="image/jpeg,image/png,application/pdf" onChange={e => setReceipt(e.target.files?.[0] || null)} />
            </label>
            <button type="button" className="site-button" disabled={!receipt || receiptLoading} onClick={() => void uploadReceipt()}>{receiptLoading ? 'جارٍ رفع الوصل...' : 'إرسال وصل العربون'}</button>
            {receiptMessage && <p role="status">{receiptMessage}</p>}
            <p className="text-small">لن يتم اعتبار العربون مؤدى حتى تراجع الإدارة الوصل وتؤكده.</p>
          </div>
        )}

        {chatUrl && (
          <div className="surface stack">
            <h3 className="font-bold">رابط المحادثة السرّي ديالك</h3>
            <p>
              احتافظ بهذا الرابط باش ترجع للمحادثة مع الصنايعي.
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
