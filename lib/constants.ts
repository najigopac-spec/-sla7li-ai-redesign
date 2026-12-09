
import { expandedServices } from '@/lib/service-catalog';

export const devices = [
  'ثلاجة',
  'مجمد',
  'تلفاز',
  'غسالة',
  'نشافة',
  'مكيف',
  'هاتف',
  'حاسوب',
  'فرن',
  'سخان الماء',
  'جهاز آخر',
] as const;

export const cities = [
  'الدار البيضاء',
  'الرباط',
  'مراكش',
  'فاس',
  'طنجة',
  'أكادير',
  'مكناس',
  'وجدة',
  'القنيطرة',
  'تطوان',
  'آسفي',
  'الجديدة',
  'بني ملال',
  'الناظور',
  'مدينة أخرى',
] as const;

// خدمات التشخيص الأساسية
export const repairSpecialties = [
  'الكهرباء والإنارة',
  'السباكة وإصلاح تسربات المياه',
  'إصلاح الثلاجات والمجمدات',
  'إصلاح التلفاز والشاشات',
  'إصلاح الغسالات والنشافات',
  'إصلاح المكيفات والتبريد',
  'إصلاح الهواتف',
  'إصلاح الحواسيب',
  'إصلاح الأفران والطباخات',
  'إصلاح سخانات الماء',
  'تركيب وإصلاح الستالايت',
  'كاميرات المراقبة وأنظمة الإنذار',
  'الطاقة الشمسية',
  'النجارة',
  'الألمنيوم والنوافذ',
  'الأبواب والأقفال',
  'الصباغة والديكور',
  'الجبص والديكور الداخلي',
  'تركيب وصيانة الأجهزة المنزلية',
  'التنظيف والصيانة المنزلية',
  'خدمات البناء والترميم',
  'خدمات أخرى',
] as const;

// جميع خدمات الصنايعية مع حذف التكرار
export const specialties = [
  ...repairSpecialties,
  ...expandedServices,
].filter(
  (item, index, all) => all.indexOf(item) === index
);

export const repairStatus = {
  new: 'جديد',
  in_progress: 'قيد المعالجة',
  closed: 'مغلق',
} as const;

export const craftsmanStatus = {
  pending: 'قيد المراجعة',
  approved: 'معتمد',
  rejected: 'مرفوض',
} as const;

export const reviewStatus = {
  pending: 'بانتظار المراجعة',
  published: 'منشور',
  hidden: 'مخفي',
} as const;

export const uncertaintyLabels = {
  low: 'منخفضة',
  medium: 'متوسطة',
  high: 'مرتفعة',
} as const;

export const ratingValues = [1, 2, 3, 4, 5] as const;

export const isOption = (
  options: readonly string[],
  value: unknown
): value is string =>
  typeof value === 'string' && options.includes(value);

export const DESCRIPTION_MAX = 800;

export const craftsmenEmpty =
  'مازال ما كاين حتى صنايعي معتمد فهاد الاختيار. واش نتا صنايعي؟ سجّل دابا.';
