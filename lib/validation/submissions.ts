import {
  cities,
  devices,
  specialties,
  isOption,
  DESCRIPTION_MAX,
  ratingValues
} from '@/lib/constants';

import { toLatinDigits } from '@/lib/codeyy/digits';

export const NAME_MAX = 80;
export const BIO_MAX = 600;
export const PHONE_MAX = 30;
export const COMMENT_MAX = 600;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

export const SAVE_ERROR = 'وقع مشكل، عاود المحاولة.';

export const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const isUuid = (value: unknown): value is string =>
  typeof value === 'string' && UUID.test(value);

export function normalizePhone(raw: string) {
  const phone = toLatinDigits(raw)
    .replace(/[\s().-]/g, '')
    .replace(/^00212/, '+212')
    .replace(/^0/, '+212');

  return /^\+212[5-7]\d{8}$/.test(phone) ? phone : '';
}

export type SubmissionKind = 'repair' | 'registration' | 'review';

export function validateSubmission(
  kind: SubmissionKind,
  body: Record<string, unknown>
) {
  const read = (key: string) =>
    typeof body[key] === 'string'
      ? (body[key] as string).trim()
      : '';

  const readRaw = (key: string) =>
    typeof body[key] === 'string'
      ? (body[key] as string)
      : '';

  const rawSpecialties = Array.isArray(body.specialties)
    ? body.specialties
    : [body.specialty];

  const selectedSpecialties = [
    ...new Set(
      rawSpecialties
        .filter((item): item is string => typeof item === 'string')
        .map(item => item.trim())
        .filter(Boolean)
    )
  ];

  const data = {
    name: read('name'),
    phone: normalizePhone(read('phone')),
    city: read('city'),
    device: read('device'),
    description: read('description'),
    specialty: selectedSpecialties[0] ?? read('specialty'),
    specialties: selectedSpecialties,
    bio: read('bio'),
    password: readRaw('password'),
    passwordConfirm: readRaw('passwordConfirm'),
    comment: read('comment'),
    rating: Number(read('rating')),
    craftsmanId: read('craftsmanId'),
    submissionToken: read('submissionToken')
  };

  const fields: Record<string, string> = {};

  if (!data.name || data.name.length > NAME_MAX) {
    fields.name = 'المرجو كتابة الاسم باختصار.';
  }

  if (kind !== 'review') {
    if (!data.phone || read('phone').length > PHONE_MAX) {
      fields.phone = 'المرجو كتابة رقم هاتف مغربي صالح للتواصل.';
    }

    if (!isOption(cities, data.city)) {
      fields.city = 'المرجو اختيار المدينة.';
    }
  }

  if (kind === 'repair') {
    if (!isOption(devices, data.device)) {
      fields.device = 'المرجو اختيار الجهاز.';
    }

    if (
      !data.description ||
      data.description.length > DESCRIPTION_MAX
    ) {
      fields.description = 'وصف لينا العطل باختصار.';
    }
  }

  if (kind === 'registration') {
    if (
      data.specialties.length === 0 ||
      data.specialties.length > specialties.length ||
      !data.specialties.every(item => isOption(specialties, item))
    ) {
      fields.specialties = 'المرجو اختيار تخصص واحد على الأقل.';
    }

    if (data.bio.length > BIO_MAX) {
      fields.bio = 'المرجو اختصار النبذة.';
    }

    if (
      data.password.length < PASSWORD_MIN ||
      data.password.length > PASSWORD_MAX
    ) {
      fields.password = 'كلمة المرور خاصها تكون بين 8 و128 حرف.';
    }

    if (data.password !== data.passwordConfirm) {
      fields.passwordConfirm = 'تأكيد كلمة المرور غير مطابق.';
    }
  }

  if (kind === 'review') {
    if (!ratingValues.some(r => r === data.rating)) {
      fields.rating = 'المرجو اختيار عدد النجوم.';
    }

    if (!data.comment || data.comment.length > COMMENT_MAX) {
      fields.comment = 'المرجو كتابة رأيك باختصار.';
    }

    if (!isUuid(data.craftsmanId)) {
      fields.form = 'هاد الصفحة ما كايناش.';
    }
  }

  if (!isUuid(data.submissionToken)) {
    fields.form = 'تعذّر تجهيز الإرسال. أعد تحميل الصفحة.';
  }

  return { data, fields };
}
