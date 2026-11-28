import type { uncertaintyLabels } from '@/lib/constants';
export type Diagnosis = { likely_diagnosis:string; possible_causes:string[]; uncertainty:keyof typeof uncertaintyLabels; safety_tips:string[] };
export type DiagnosisInput = { device:string; description:string; image?:string };
export const ANALYSIS_ERROR='ما قدرناش نحلّلو العطل دابا. عاود من بعد شوية.';
export const IMAGE_ERROR='المرجو اختيار صورة بصيغة JPEG أو PNG أو WebP.';
export const modes={real:'التحليل عبر خدمة الذكاء المتصلة',demo:'عرض تجريبي؛ لا يحلل الوصف أو الصورة فعليًا',unavailable:'التحليل غير مفعّل بعد.'} as const;
export type Mode=keyof typeof modes;
