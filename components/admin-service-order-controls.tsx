
'use client';

import { useState, useTransition } from 'react';
import { updateServiceOrderStatus } from '@/actions/service-orders';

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
}: {
  id: string;
  status: string;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const availableActions = actions[status] || [];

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

  if (!availableActions.length) {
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

      {message && <p role="status">{message}</p>}
      {error && <p role="alert" className="text-destructive">{error}</p>}
    </div>
  );
}
