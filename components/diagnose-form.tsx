'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Image from 'next/image';

import {
  Refrigerator,
  Tv,
  WashingMachine,
  AirVent,
  Smartphone,
  Laptop,
  CookingPot,
  Droplets,
  Camera,
  LoaderCircle,
  Wrench,
  Zap,
  Sun,
  Hammer,
  Paintbrush,
  Lock,
  Satellite,
  type LucideIcon,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { SafetyNote } from './safety-note';
import { DiagnosisResult } from './diagnosis-result';

import {
  devices,
  repairSpecialties,
  DESCRIPTION_MAX,
} from '@/lib/constants';

import {
  ANALYSIS_ERROR,
  IMAGE_ERROR,
  type Mode,
  type Diagnosis,
  type DiagnosisInput,
} from '@/lib/diagnosis/types';

import { diagnosisFields } from '@/lib/validation/diagnosis';

type Category = 'devices' | 'services' | '';

const deviceSpecialties = [
  'إصلاح الثلاجات والمجمدات',
  'إصلاح التلفاز والشاشات',
  'إصلاح الغسالات والنشافات',
  'إصلاح المكيفات والتبريد',
  'إصلاح الهواتف',
  'إصلاح الحواسيب',
  'إصلاح الأفران والطباخات',
  'إصلاح سخانات الماء',
];

const homeServices = repairSpecialties.filter(
  name => !deviceSpecialties.includes(name)
);

const icons: Record<string, LucideIcon> = {
  'ثلاجة': Refrigerator,
  'مجمد': Refrigerator,
  'تلفاز': Tv,
  'غسالة': WashingMachine,
  'نشافة': WashingMachine,
  'مكيف': AirVent,
  'هاتف': Smartphone,
  'حاسوب': Laptop,
  'فرن': CookingPot,
  'سخان الماء': Droplets,
  'جهاز آخر': Wrench,

  'الكهرباء والإنارة': Zap,
  'السباكة وإصلاح تسربات المياه': Droplets,
  'إصلاح الثلاجات والمجمدات': Refrigerator,
  'إصلاح التلفاز والشاشات': Tv,
  'إصلاح الغسالات والنشافات': WashingMachine,
  'إصلاح المكيفات والتبريد': AirVent,
  'إصلاح الهواتف': Smartphone,
  'إصلاح الحواسيب': Laptop,
  'إصلاح الأفران والطباخات': CookingPot,
  'إصلاح سخانات الماء': Droplets,
  'تركيب وإصلاح الستالايت': Satellite,
  'كاميرات المراقبة وأنظمة الإنذار': Camera,
  'الطاقة الشمسية': Sun,
  'النجارة': Hammer,
  'الألمنيوم والنوافذ': Wrench,
  'الأبواب والأقفال': Lock,
  'الصباغة والديكور': Paintbrush,
  'الجبص والديكور الداخلي': Paintbrush,
  'تركيب وصيانة الأجهزة المنزلية': Wrench,
  'التنظيف والصيانة المنزلية': Wrench,
  'خدمات البناء والترميم': Hammer,
  'خدمات أخرى': Wrench,
};

async function resize(file: File) {
  if (
    !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
    file.size > 25_000_000
  ) {
    throw new Error(IMAGE_ERROR);
  }

  const bitmap = await createImageBitmap(file);

  try {
    const ratio = Math.min(
      1,
      1200 / Math.max(bitmap.width, bitmap.height)
    );

    const canvas = document.createElement('canvas');

    canvas.width = Math.max(
      1,
      Math.round(bitmap.width * ratio)
    );

    canvas.height = Math.max(
      1,
      Math.round(bitmap.height * ratio)
    );

    const ctx = canvas.getContext('2d');

    if (!ctx) {
      throw new Error(IMAGE_ERROR);
    }

    ctx.drawImage(
      bitmap,
      0,
      0,
      canvas.width,
      canvas.height
    );

    return canvas.toDataURL('image/jpeg', 0.78);
  } finally {
    bitmap.close();
  }
}

export function DiagnoseForm({
  endpoint,
  initialMode,
  initialMessage,
  demoNotice,
}: {
  endpoint: string;
  initialMode: Mode;
  initialMessage: string;
  demoNotice: React.ReactNode;
}) {
  const fileInput = useRef<HTMLInputElement>(null);

  const [ready, setReady] = useState(false);
  const [category, setCategory] = useState<Category>('');
  const [device, setDevice] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [processing, setProcessing] = useState(false);

  const [status, setStatus] = useState({
    mode: initialMode,
    message: initialMessage,
  });

  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState('');

  const [output, setOutput] = useState<{
    result: Diagnosis;
    input: DiagnosisInput;
    mode: Mode;
    message: string;
  }>();

  const options =
    category === 'devices'
      ? devices
      : category === 'services'
        ? homeServices
        : [];

  useEffect(() => {
    setReady(true);

    const ac = new AbortController();

    fetch(endpoint, { signal: ac.signal })
      .then(r => (r.ok ? r.json() : null))
      .then(v => {
        if (v) setStatus(v);
      })
      .catch(() => {});

    return () => ac.abort();
  }, [endpoint]);

  function chooseCategory(value: Category) {
    setCategory(value);
    setDevice('');
    setFields({});
    setError('');
    setOutput(undefined);
  }

  async function analyze(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (busy || processing) return;

    const checked = diagnosisFields(device, description);

    setFields(checked);
    setError('');
    setOutput(undefined);

    if (Object.keys(checked).length) return;

    setBusy(true);

    const input: DiagnosisInput = {
      device,
      description: description.trim(),
      image,
    };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
        signal: AbortSignal.timeout(40000),
      });

      const data = await response.json();

      if (!response.ok) {
        setFields(data.fields ?? {});
        setError(data.error ?? data.message ?? ANALYSIS_ERROR);
        return;
      }

      if (!data.ok || !data.result) {
        throw new Error(ANALYSIS_ERROR);
      }

      setStatus({
        mode: data.mode,
        message: data.message,
      });

      setOutput({
        result: data.result,
        input,
        mode: data.mode,
        message: data.message,
      });
    } catch {
      setError(ANALYSIS_ERROR);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <p className="text-small subtle" data-design-type="small">
        {status.mode === 'demo' ? demoNotice : status.message}
      </p>

      <form
        className="stack"
        onSubmit={analyze}
        noValidate
        data-project-use="use:ed922fea-f4b9-4fb3-9c76-b286eb74e826"
      >
        <fieldset className="field" disabled={busy}>
          <legend className="text-card-title" data-design-type="card-title">
            اختار نوع المشكل
          </legend>

          <div className="device-grid">
            <Button
              className="site-button"
              variant={category === 'devices' ? 'secondary' : 'outline'}
              type="button"
              aria-pressed={category === 'devices'}
              onClick={() => chooseCategory('devices')}
            >
              <Refrigerator aria-hidden="true" />
              الأجهزة المنزلية والإلكترونية
            </Button>

            <Button
              className="site-button"
              variant={category === 'services' ? 'secondary' : 'outline'}
              type="button"
              aria-pressed={category === 'services'}
              onClick={() => chooseCategory('services')}
            >
              <Wrench aria-hidden="true" />
              خدمات المنازل والصيانة
            </Button>
          </div>
        </fieldset>

        {category && (
          <fieldset className="field" disabled={busy}>
            <legend className="text-card-title" data-design-type="card-title">
              {category === 'devices' ? 'اختار الجهاز' : 'اختار الخدمة'}
            </legend>

            <div
              className="device-grid"
              data-project-use="use:07c8c481-6a6a-4c94-be62-fc49b670d5fe"
            >
              {options.map(name => {
                const Icon = icons[name] ?? Wrench;

                return (
                  <Button
                    className="site-button"
                    variant={name === device ? 'secondary' : 'outline'}
                    type="button"
                    key={name}
                    aria-pressed={name === device}
                    aria-describedby={fields.device ? 'device-error' : undefined}
                    onClick={() => {
                      setDevice(name);
                      setFields(f => ({ ...f, device: '' }));
                      setOutput(undefined);
                      setError('');
                    }}
                  >
                    <Icon aria-hidden="true" />
                    {name}
                  </Button>
                );
              })}
            </div>

            {fields.device && (
              <p id="device-error" className="text-small text-destructive">
                {fields.device}
              </p>
            )}
          </fieldset>
        )}

        <label className="field" htmlFor="fault-description">
          وصف المشكل

          <Textarea
            className="field-control"
            id="fault-description"
            name="description"
            dir="auto"
            value={description}
            onChange={e => setDescription(e.target.value)}
            maxLength={DESCRIPTION_MAX}
            disabled={busy}
            placeholder="مثلاً: الكهرباء كتقطع أو الثلاجة ما بقاتش كتبرد"
            aria-invalid={!!fields.description}
            aria-describedby={
              fields.description ? 'description-error' : undefined
            }
          />
        </label>

        {fields.description && (
          <p id="description-error" className="text-small text-destructive">
            {fields.description}
          </p>
        )}

        <div className="surface field">
          <p className="flex items-center gap-unit">
            <Camera aria-hidden="true" />
            صورة المشكل (اختيارية)
          </p>

          <Button
            type="button"
            variant="outline"
            className="site-button"
            disabled={!ready || busy || processing}
            onClick={() => fileInput.current?.click()}
          >
            {image ? 'تغيير الصورة' : 'اختيار صورة'}
          </Button>

          <input
            ref={fileInput}
            hidden
            id="fault-image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={busy || processing}
            className="field-control"
            aria-describedby={fields.image ? 'image-error' : undefined}
            onChange={async e => {
              const target = e.currentTarget;
              const file = target.files?.[0];

              if (!file) return;

              setProcessing(true);
              setImage(undefined);
              setOutput(undefined);
              setError('');
              setFields(f => ({ ...f, image: '' }));

              try {
                setImage(await resize(file));
              } catch {
                setFields(f => ({
                  ...f,
                  image: IMAGE_ERROR,
                }));
              } finally {
                target.value = '';
                setProcessing(false);
              }
            }}
          />

          {processing && (
            <p role="status">جارٍ تجهيز الصورة…</p>
          )}

          {fields.image && (
            <p id="image-error" className="text-small text-destructive">
              {fields.image}
            </p>
          )}

          {image && (
            <div className="button-row items-center">
              <Image
                unoptimized
                width={160}
                height={112}
                src={image}
                alt="معاينة صورة المشكل"
                className="upload-preview"
              />

              <Button
                variant="outline"
                type="button"
                className="site-button"
                disabled={busy || processing}
                onClick={() => {
                  setImage(undefined);
                  setOutput(undefined);
                  setFields(f => ({ ...f, image: '' }));
                }}
              >
                إزالة الصورة
              </Button>
            </div>
          )}
        </div>

        <SafetyNote useId="use:b58501ec-ce33-44b3-a463-df14ae6fd2cc" />

        <Button
          type="submit"
          className="site-button w-full"
          disabled={
            !ready ||
            busy ||
            processing ||
            status.mode === 'unavailable'
          }
          data-project-use="use:8a1763d0-9340-43bb-9306-cde6ebb635aa"
        >
          {busy ? (
            <>
              <LoaderCircle
                className="animate-spin pending-spinner"
                aria-hidden="true"
              />
              كنحلّلو المشكل…
            </>
          ) : (
            'حلّل المشكل'
          )}
        </Button>

        {error && (
          <p className="surface notice-error" role="alert">
            {error}
          </p>
        )}
      </form>

      <div aria-live="polite">
        {output && (
          <DiagnosisResult
            {...output}
            notice={
              output.mode === 'demo'
                ? demoNotice
                : <p className="text-small subtle">{output.message}</p>
            }
          />
        )}
      </div>
    </>
  );
}
