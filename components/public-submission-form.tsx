
'use client';

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Star } from 'lucide-react';

import {
  cities,
  specialties,
  DESCRIPTION_MAX,
  ratingValues
} from '@/lib/constants';

import {
  devices as serviceDevices,
  getDeviceServices
} from '@/lib/service-catalog';

import { formatNumber } from '@/lib/format';

import {
  validateSubmission,
  type SubmissionKind,
  NAME_MAX,
  BIO_MAX,
  PHONE_MAX,
  COMMENT_MAX,
  SAVE_ERROR
} from '@/lib/validation/submissions';

import { readRepairReceipt } from '@/actions/repair-requests';

export function PublicSubmissionForm({
  kind,
  endpoint,
  defaults = {},
  craftsmanId,
  submitUse,
  flowUse,
  cityUse,
  optionUse,
  buttonLabel,
  children
}: {
  kind: SubmissionKind;
  endpoint: string;
  defaults?: Record<string, string>;
  craftsmanId?: string;
  submitUse: string;
  flowUse: string;
  cityUse?: string;
  optionUse?: string;
  buttonLabel: string;
  children?: ReactNode;
}) {
  const initialService = defaults.device ?? '';

  const initialDevice =
    serviceDevices.find(device =>
      initialService.endsWith(` — ${device}`)
    ) ??
    (serviceDevices.includes(
      initialService as typeof serviceDevices[number]
    )
      ? initialService
      : '');

  const [selectedDevice, setSelectedDevice] = useState(initialDevice);

  const [selectedService, setSelectedService] = useState(
    initialDevice && initialService.endsWith(` — ${initialDevice}`)
      ? initialService
      : ''
  );

  const token = useRef('');
  const submitting = useRef(false);

  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(false);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ message: string; id?: number }>();

  useEffect(() => setReady(true), []);

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (submitting.current || result) return;

    token.current ||= crypto.randomUUID();

    const formData = new FormData(e.currentTarget);

    const body = {
      ...Object.fromEntries(formData),
      specialties: formData.getAll('specialties').map(String),
      submissionToken: token.current,
      craftsmanId
    };

    const valid = validateSubmission(kind, body);

    setFields(valid.fields);
    setError(valid.fields.form ?? '');

    if (Object.keys(valid.fields).length) return;

    submitting.current = true;
    setPending(true);

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(15000)
      });

      const data = await res.json();

      if (kind === 'repair' && res.status === 409 && data.replay) {
        const receipt = await readRepairReceipt(token.current);

        if (receipt.ok) {
          setResult(receipt);
          return;
        }

        setError(receipt.error);
        return;
      }

      if (!res.ok || !data.ok || data.mode !== 'real') {
        setFields(data.fields ?? {});
        setError(
          data.fields && !data.fields.form
            ? ''
            : data.error ?? SAVE_ERROR
        );
        return;
      }

      setResult(data);
    } catch {
      setError(SAVE_ERROR);
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  const issue = (name: string) =>
    fields[name] ? (
      <span
        id={`${kind}-${name}-error`}
        className="text-small text-destructive"
        role="alert"
      >
        {fields[name]}
      </span>
    ) : null;

  const props = (name: string) => ({
    id: `${kind}-${name}`,
    name,
    'aria-invalid': !!fields[name],
    'aria-describedby': fields[name]
      ? `${kind}-${name}-error`
      : undefined,
    className: 'field-control',
    defaultValue: defaults[name] ?? ''
  });

  const field = (
    name: string,
    label: string,
    control: ReactNode,
    useId?: string
  ) => (
    <div className="field" data-project-use={useId}>
      <label htmlFor={`${kind}-${name}`}>{label}</label>
      {control}
      {issue(name)}
    </div>
  );

  const select = (
    name: string,
    label: string,
    options: readonly string[],
    useId?: string
  ) =>
    field(
      name,
      label,
      <select {...props(name)}>
        <option value="">{`اختيار ${label}`}</option>
        {options.map(item => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>,
      useId
    );

  const deviceServices = selectedDevice
    ? getDeviceServices(selectedDevice)
    : [];

  return (
    <div className="stack" data-project-use={flowUse}>
      {result ? (
        <div className="surface notice-success stack" role="status">
          <h2 className="text-card-title" data-design-type="card-title">
            {result.message}
          </h2>

          {result.id !== undefined && (
            <p>
              رقم الطلب:{' '}
              <bdi
                className="text-numeric-ltr numeric"
                data-design-type="numeric-ltr"
                dir="ltr"
              >
                {formatNumber(result.id, { useGrouping: false })}
              </bdi>
            </p>
          )}

          {children}
        </div>
      ) : (
        <form className="stack" noValidate onSubmit={send}>
          <input
            name="website"
            type="text"
            hidden
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />

          <input
            type="hidden"
            name="submissionToken"
            value={token.current}
          />

          <fieldset disabled={pending} className="stack">
            {kind === 'review' && (
              <fieldset
                className="field"
                aria-describedby={
                  fields.rating
                    ? `${kind}-rating-error`
                    : undefined
                }
              >
                <legend>عدد النجوم</legend>

                <div className="star-picker">
                  {ratingValues.map(n => (
                    <label key={n}>
                      <input
                        type="radio"
                        className="sr-only"
                        name="rating"
                        value={n}
                        aria-label={`${formatNumber(n)} نجوم`}
                      />

                      <Star className="star" aria-hidden="true" />

                      <span className="text-small" aria-hidden="true">
                        {formatNumber(n)}
                      </span>
                    </label>
                  ))}
                </div>

                {issue('rating')}
              </fieldset>
            )}

            {field(
              'name',
              'الاسم',
              <Input
                {...props('name')}
                autoComplete="name"
                maxLength={NAME_MAX}
              />
            )}

            {kind === 'repair' &&
              field(
                'phone',
                'رقم الهاتف',
                <Input
                  {...props('phone')}
                  type="tel"
                  dir="ltr"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={PHONE_MAX}
                />
              )}

            {kind !== 'review' &&
              select('city', 'المدينة', cities, cityUse)}

            {kind === 'repair' && (
              <>
                {field(
                  'deviceChoice',
                  'اختار الجهاز',
                  <select
                    id={`${kind}-deviceChoice`}
                    name="deviceChoice"
                    className="field-control"
                    value={selectedDevice}
                    onChange={event => {
                      setSelectedDevice(event.target.value);
                      setSelectedService('');

                      setFields(current => ({
                        ...current,
                        device: ''
                      }));
                    }}
                  >
                    <option value="">اختار الجهاز أولاً</option>

                    {serviceDevices.map(device => (
                      <option key={device} value={device}>
                        {device}
                      </option>
                    ))}
                  </select>,
                  optionUse
                )}

                {field(
                  'device',
                  'اختار المهمة المطلوبة',
                  <select
                    id={`${kind}-device`}
                    name="device"
                    className="field-control"
                    value={selectedService}
                    disabled={!selectedDevice}
                    aria-invalid={!!fields.device}
                    aria-describedby={
                      fields.device
                        ? `${kind}-device-error`
                        : undefined
                    }
                    onChange={event =>
                      setSelectedService(event.target.value)
                    }
                  >
                    <option value="">
                      {selectedDevice
                        ? 'اختار المهمة'
                        : 'اختار الجهاز أولاً'}
                    </option>

                    {deviceServices.map(service => (
                      <option key={service} value={service}>
                        {service.slice(0, service.lastIndexOf(' — '))}
                      </option>
                    ))}
                  </select>
                )}

                {field(
                  'description',
                  'وصف العطل',
                  <Textarea
                    {...props('description')}
                    dir="auto"
                    maxLength={DESCRIPTION_MAX}
                  />
                )}
              </>
            )}

            {kind === 'registration' && (
              <>
                <fieldset
                  className="field stack"
                  aria-describedby={
                    fields.specialties
                      ? `${kind}-specialties-error`
                      : undefined
                  }
                >
                  <legend>اختار التخصصات ديالك</legend>

                  <p className="subtle text-small">
                    تقدر تختار أكثر من تخصص.
                  </p>

                  <div className="stack">
                    {specialties.map(item => (
                      <label
                        key={item}
                        className="flex items-center gap-unit"
                      >
                        <input
                          type="checkbox"
                          name="specialties"
                          value={item}
                          className="accent-current"
                        />
                        <span>{item}</span>
                      </label>
                    ))}
                  </div>

                  {issue('specialties')}
                </fieldset>

                {field(
                  'phone',
                  'رقم التواصل',
                  <Input
                    {...props('phone')}
                    type="tel"
                    dir="ltr"
                    inputMode="tel"
                    autoComplete="tel"
                    maxLength={PHONE_MAX}
                  />
                )}

                {field(
                  'password',
                  'كلمة المرور',
                  <Input
                    {...props('password')}
                    type="password"
                    autoComplete="new-password"
                    maxLength={128}
                  />
                )}

                {field(
                  'passwordConfirm',
                  'تأكيد كلمة المرور',
                  <Input
                    {...props('passwordConfirm')}
                    type="password"
                    autoComplete="new-password"
                    maxLength={128}
                  />
                )}

                {field(
                  'bio',
                  'نبذة (اختيارية)',
                  <Textarea
                    {...props('bio')}
                    dir="auto"
                    maxLength={BIO_MAX}
                  />
                )}

                <p className="subtle text-small">
                  سيظهر رقم التواصل في الدليل بعد اعتماد التسجيل.
                </p>
              </>
            )}

            {kind === 'review' &&
              field(
                'comment',
                'الرأي',
                <Textarea
                  {...props('comment')}
                  dir="auto"
                  maxLength={COMMENT_MAX}
                />
              )}
          </fieldset>

          {error && (
            <p className="surface notice-error" role="alert">
              {error}
            </p>
          )}

          <Button
            className="site-button w-full"
            type="submit"
            disabled={!ready || pending}
            data-project-use={submitUse}
          >
            {pending ? 'جارٍ الإرسال…' : buttonLabel}
          </Button>
        </form>
      )}
    </div>
  );
}
