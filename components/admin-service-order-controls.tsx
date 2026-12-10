
'use client';

import { useState, useTransition } from 'react';
import { updateServiceOrderStatus, updateServiceOrderDeposit } from '@/actions/service-orders';

const actions: Record<string, { status: string; label: string }[]> = {
  new: [
    { status: 'accepted', label: 'قبول الطلب' },
    { status: 'cancelled', label: 'إلغاء الطلب' },
  ],
  accepted: [
    { status: 'in_progress', label: 'بداية الخدمة' },
    { status: 'cancelled', label: 'إلغاء الطلب' },
  ],
  in_progress: [
    { status: 'completed', label: 'تأكيد الإتمام' },
  ],
};

export function AdminServiceOrderControls({
  id,
  status,
  depositStatus,
}: {
  id: string;
  status: string;
  depositStatus?: string;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const availableActions = actions[status] || [];

  function reviewDeposit(nextStatus: 'verified' | 'rejected') {
    setMessage(''); setError('');
    startTransition(async () => {
      const result = await updateServiceOrderDeposit(id, nextStatus);
      if (!result.ok) { setError(result.error || 'تعذر تحديث العربون.'); return; }
      window.location.reload();
    });
  }

  function update(nextStatus: string) {
    setMessage('');
    setError('');

    startTransition(async () => {
      const result = await updateServiceOrderStatus(id, nextStatus);

      if (!result.ok) {
        setError(result.error || 'تعذر تحديث الطلب.');
        return;
      }

      setMessage(result.message || 'تم تحديث الطلب.');
      window.location.reload();
    });
  }

  if (!availableActions.length && depositStatus !== 'under_review') {
    return <span className="text-small">لا توجد إجراءات متاحة</span>;
  }

  return (
    <div className="field">
      <div className="button-row">
        {availableActions.map((action) => (
          <button
            key={action.status}
            type="button"
            disabled={pending}
            onClick={() => update(action.status)}
            className="site-button"
          >
            {pending ? 'جارٍ الحفظ...' : action.label}
          </button>
        ))}
      </div>

      {depositStatus === 'under_review' && (
        <div className="stack">
          <a className="font-bold underline" href={`/api/admin/service-orders/receipt/${id}`} target="_blank" rel="noreferrer">فتح وصل العربون</a>
          <div className="button-row">
            <button type="button" disabled={pending} onClick={() => reviewDeposit('verified')} className="site-button">تأكيد العربون</button>
            <button type="button" disabled={pending} onClick={() => reviewDeposit('rejected')} className="site-button">رفض الوصل</button>
          </div>
        </div>
      )}
      {message && <p role="status">{message}</p>}
      {error && <p role="alert" className="text-destructive">{error}</p>}
    </div>
  );
}
