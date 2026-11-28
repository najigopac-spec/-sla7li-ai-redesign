import { PROJECT_FORMAT_SETTINGS } from "./project-format-settings";
export { PROJECT_FORMAT_SETTINGS } from "./project-format-settings";

/**
 * سياسةُ الأرقامِ والتواريخِ والأوقاتِ — **مصدرٌ واحدٌ لكلِّ المشروع**. الدليلُ (مراجعةُ دعوةِ الزفاف):
 * العدّادُ عرضَ أرقامًا هنديّةً (٠-٩) بينما التاريخُ والنموذجُ غربيّةً (0-9) على شاشةٍ واحدة.
 * اخترِ السياسةَ مرّةً هنا، واستدعِ هذه الدوالَّ في كلِّ مكانٍ — لا `Intl.NumberFormat("ar-SA")`
 * متناثرةً (تلك تُنتجُ أرقامًا هنديّةً افتراضيًّا في بعضِ المحرّكاتِ وغربيّةً في غيرِها).
 *
 * **الوصفةُ الواحدة (W11):** اللغةُ + نظامُ الأرقامِ + التقويمُ + المنطقةُ الزمنيّةُ تُمرَّرُ **خياراتٍ صريحةً** في كائنِ
 * الخيارات (`numberingSystem`/`calendar`/`timeZone`) — لا يُبنى وسمُ لغةٍ يدويًّا أبدًا: وسمٌ مثل
 * `ar-SA-u-nu-latn-u-ca-gregory` (`-u-` مزدوج) غيرُ صالحٍ BCP-47 ويرمي `RangeError: Incorrect locale information`
 * فتسقطُ كلُّ صفحةٍ تعرضُ رقمًا (HTTP 500 — حادثةُ «شاورما» في lib/hours.ts موازٍ). لا ملفَّ ساعاتٍ موازيًا:
 * ساعاتُ العملِ عبرَ `formatOperatingHours` من `<KEY>_SCHEDULE` في lib/site-config.ts.
 *
 * الخليجُ: التاريخُ المزدوجُ (هجريّ + ميلاديّ) لصفحاتِ المناسباتِ عبرَ `formatDualCalendarDate`.
 *
 * السنةُ وحدَها (التذييلُ «© 2026»، سنةُ التأسيس) عبرَ `formatYear` — لا `formatNumber(year)` الذي يُدرجُ
 * فاصلَ آلافٍ («2,026» / «٢٬٠٢٦»).
 */

/** "western" = 0-9 (الأشيعُ في الخليجِ للأسعارِ/الجوّالِ)؛ "arabic-indic" = ٠-٩؛ أو اسمُ نظامِ ترقيمٍ
 * آخرَ تختارُه لغةُ المشروع (مثل "arabext" أو "deva"). اخترْ مرّةً واحدة. */
export type DigitPolicy = "western" | "arabic-indic" | (string & {});

/**
 * هذا الملفُّ يعملُ في الويبِ وفي تطبيقِ الجوّالِ (Expo / Hermes). Intl في Hermes فيه Collator وDateTimeFormat
 * وNumberFormat فقط — لا Locale ولا ListFormat ولا RelativeTimeFormat — فلا يُستدعى غيرُها عند التحميل،
 * وما ليس فيه يُستدعى إن وُجد وإلّا فبديلٌ حتميٌّ (أدناه). النتيجةُ في الويبِ هي نفسُها بلا تغيير.
 */
const LOCALE_SUBTAGS = (() => {
  let canonical: string = PROJECT_FORMAT_SETTINGS.locale;
  try {
    if (typeof Intl.getCanonicalLocales === "function") canonical = Intl.getCanonicalLocales(canonical)[0] ?? canonical;
  } catch {
    // وسمٌ غيرُ صالحٍ يصلُ إلى المنسِّقاتِ كما هو، ولا يُسقطُ تحميلَ الملفّ.
  }
  return canonical.toLowerCase().split("-");
})();

/** قيمةُ مفتاحِ امتدادِ Unicode في وسمِ لغةِ المشروع (`-u-nu-arab` ⇒ "arab")، كما يقرؤها Intl.Locale. */
function localeKeyword(key: "nu" | "ca"): string | undefined {
  let index = LOCALE_SUBTAGS.indexOf("u", 1);
  const privateUse = LOCALE_SUBTAGS.indexOf("x", 1);
  if (index < 0 || (privateUse >= 0 && privateUse < index)) return undefined;
  for (index++; index < LOCALE_SUBTAGS.length && LOCALE_SUBTAGS[index].length > 2; index++);
  while (index < LOCALE_SUBTAGS.length && LOCALE_SUBTAGS[index].length === 2) {
    const keyword = LOCALE_SUBTAGS[index];
    const type: string[] = [];
    for (index++; index < LOCALE_SUBTAGS.length && LOCALE_SUBTAGS[index].length > 2; index++) type.push(LOCALE_SUBTAGS[index]);
    if (keyword === key) return type.length ? type.join("-") : "true";
  }
  return undefined;
}

const PROJECT_NUMBERING_SYSTEM = localeKeyword("nu");
/** سياسةُ المشروع: نظامُ الترقيمِ الذي تختارُه لغتُه كاملًا، والافتراضيُّ لكلِّ الدوالّ أدناه. */
export const DIGIT_POLICY: DigitPolicy = PROJECT_NUMBERING_SYSTEM === "arab" ? "arabic-indic"
  : !PROJECT_NUMBERING_SYSTEM || PROJECT_NUMBERING_SYSTEM === "latn" ? "western" : PROJECT_NUMBERING_SYSTEM;
/** لغة المشروع من مصدر الإعدادات المشترك. */
export const FORMAT_LOCALE = PROJECT_FORMAT_SETTINGS.locale;
/** عملةُ المحرّكاتِ المشتركةِ (المال/المستندات) من مصدرِ الإعداداتِ نفسِه؛ مشروعٌ بلا عملةٍ مفهومةٍ يبقى على الريال. */
export const FORMAT_CURRENCY: string = PROJECT_FORMAT_SETTINGS.currency ?? "SAR";
/** المنطقةُ الزمنيّةُ الواحدةُ للتطبيق. */
export const FORMAT_TIME_ZONE = PROJECT_FORMAT_SETTINGS.timeZone;

type Calendar = string;
const FORMAT_CALENDAR = localeKeyword("ca") ?? "gregory";
const FORMAT_LANGUAGE = LOCALE_SUBTAGS[0];

function numberingSystem(policy: DigitPolicy = DIGIT_POLICY): string {
  return policy === "western" ? "latn" : policy === "arabic-indic" ? "arab" : policy;
}

/** مُنسِّقُ الأرقامِ الواحد: الخياراتُ صريحةٌ — لا وسمَ لغةٍ يُركَّب. */
function numberFormatter(options: Intl.NumberFormatOptions = {}, policy?: DigitPolicy): Intl.NumberFormat {
  return new Intl.NumberFormat(FORMAT_LOCALE, { numberingSystem: numberingSystem(policy), ...options });
}

/** مُنسِّقُ التواريخِ الواحد: التقويمُ ونظامُ الأرقامِ والمنطقةُ الزمنيّةُ خياراتٌ صريحة. */
function dateFormatter(calendar: Calendar, options: Intl.DateTimeFormatOptions = {}, policy?: DigitPolicy): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat(FORMAT_LOCALE, {
    calendar,
    numberingSystem: numberingSystem(policy),
    timeZone: FORMAT_TIME_ZONE,
    ...options,
  });
}

/** يحوّلُ أرقامَ نصٍّ جاهزٍ إلى سياسةِ المشروعِ (لنصوصٍ لا تمرُّ بـIntl). */
export function toPolicyDigits(text: string, policy?: DigitPolicy): string {
  // Latin, Arabic-Indic and Persian input digits all reach the project's numbering system.
  const formatter = numberFormatter({ useGrouping: false }, policy);
  return normalizeDigits(text).replace(/[0-9]/g, digit => formatter.format(Number(digit)));
}

/** Numeric input is independent of the project's display digit policy. */
export function normalizeDigits(raw: string): string {
  return raw.replace(/[٠-٩۰-۹]/gu, digit => {
    const code = digit.charCodeAt(0);
    return String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
  });
}

/**
 * Parses one complete numeric input, independently of the display digit policy.
 * Keep the original string in a type="text" input with inputMode="decimal";
 * null means empty/incomplete/invalid, never zero or a partially parsed prefix.
 *
 * Grammar after trimming outer whitespace and normalizing Latin, Arabic-Indic
 * and Persian digits (mixed digit scripts are allowed):
 *   [+-]? (digits (decimal digits?)? | decimal digits) ([eE] [+-]? digits)?
 * Here digits means one or more digits; decimal is exactly one of . , ٫.
 * A trailing decimal is valid ("12," = 12); a bare sign/decimal or unfinished
 * exponent is incomplete. Commas ALWAYS mean decimals: "1,234" = 1.234, not
 * 1234. Grouping separators, internal whitespace, units and other text are not
 * removed. CSV must parse its structure first, then interpret cells under the
 * declared column/locale contract; do not pass an entire CSV to this helper.
 *
 * Returns finite JavaScript Numbers, including scientific notation. Ordinary
 * Number precision/rounding/underflow apply; no artificial size/precision cap.
 */
export function parseNumberInput(raw: string): number | null {
  const normalized = normalizeDigits(raw.trim()).replace(/[,٫]/gu, ".");
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/u.test(normalized)) return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

/** Integer identifiers/counts: normalization precedes the shared field bounds. */
export function parseIntegerInput(raw: unknown, options: { min?: number; max?: number } = {}): number | null {
  if (typeof raw !== "string" && typeof raw !== "number") return null;
  const value = parseNumberInput(String(raw));
  return value !== null && Number.isSafeInteger(value)
    && value >= (options.min ?? Number.MIN_SAFE_INTEGER)
    && value <= (options.max ?? Number.MAX_SAFE_INTEGER) ? value : null;
}

/** Query strings always produce a usable positive integer, including ?page=1.01. */
export function parsePage(raw: unknown, max = Number.MAX_SAFE_INTEGER): number {
  const first = Array.isArray(raw) ? raw[0] : raw;
  const value = typeof first === "string" || typeof first === "number" ? parseNumberInput(String(first)) : null;
  const ceiling = Number.isSafeInteger(max) && max > 0 ? max : Number.MAX_SAFE_INTEGER;
  return value === null ? 1 : Math.max(1, Math.min(ceiling, Math.trunc(value)));
}

/** Use the same page result for LIMIT/OFFSET; no fractional/overflowing SQL offset. */
export function pagination(raw: unknown, pageSize = 20): { page: number; limit: number; offset: number } {
  const limit = Number.isSafeInteger(pageSize) && pageSize > 0 ? pageSize : 20;
  const page = parsePage(raw, Math.floor(Number.MAX_SAFE_INTEGER / limit));
  return { page, limit, offset: (page - 1) * limit };
}

export function formatNumber(value: number, options: Intl.NumberFormatOptions = {}, policy?: DigitPolicy): string {
  return numberFormatter(options, policy).format(value);
}

export function formatCurrency(value: number, currency = PROJECT_FORMAT_SETTINGS.currency, policy?: DigitPolicy): string {
  return formatNumber(value, currency ? { style: "currency", currency } : {}, policy);
}

/** جزءٌ من عدّادٍ (أيام/ساعات/دقائق/ثوانٍ) بخانتين وبسياسةِ الأرقامِ نفسِها — يُحسَبُ على الخادمِ أوّلًا. */
export function formatCountdownPart(value: number, policy?: DigitPolicy): string {
  return formatNumber(Math.max(0, Math.trunc(value)), { minimumIntegerDigits: 2, useGrouping: false }, policy);
}

/**
 * سنةٌ ميلاديّةٌ بلا فاصلِ آلافٍ وبسياسةِ الأرقام: 2026 ⇒ «2026» / «٢٠٢٦» (لا «2,026»).
 * الرقمُ سنةٌ (لا طابعٌ زمنيّ)؛ الـDate تُؤخذُ سنتُه في FORMAT_TIME_ZONE كما في formatDate؛ قيمةٌ غيرُ صالحةٍ ⇒ "".
 */
export function formatYear(value: Date | number, policy?: DigitPolicy): string {
  const year = typeof value === "number"
    ? Math.trunc(value)
    : Number.isNaN(value.getTime())
      ? Number.NaN
      : calendarYear(value);
  return Number.isFinite(year) ? formatNumber(year, { useGrouping: false }, policy) : "";
}

/** السنةُ الميلاديّةُ لِلحظةٍ في FORMAT_TIME_ZONE (formatToParts إن وُجد، وإلّا أرقامُ النصِّ اللاتينيّة). */
function calendarYear(value: Date): number {
  const formatter = dateFormatter("gregory", { year: "numeric" }, "western");
  if (typeof formatter.formatToParts === "function") {
    return Number(formatter.formatToParts(value).find((part) => part.type === "year")?.value);
  }
  return Number(/\d+/u.exec(formatter.format(value))?.[0]);
}

export function formatDate(value: Date | string | number, options: Intl.DateTimeFormatOptions = { dateStyle: "long" }, policy?: DigitPolicy): string {
  return dateFormatter(FORMAT_CALENDAR, options, policy).format(new Date(value));
}

export function formatDateTime(value: Date | string | number, timeZone = FORMAT_TIME_ZONE, policy?: DigitPolicy): string {
  return dateFormatter(FORMAT_CALENDAR, { dateStyle: "full", timeStyle: "short", timeZone }, policy).format(new Date(value));
}

export function formatHijriDate(value: Date | string | number, options: Intl.DateTimeFormatOptions = { dateStyle: "long" }, policy?: DigitPolicy): string {
  return dateFormatter("islamic-umalqura", options, policy).format(new Date(value));
}

/** تاريخٌ مزدوجٌ للمناسباتِ الخليجيّة: «الجمعة 18 ديسمبر 2026 — 8 رجب 1448هـ». */
export function formatDualCalendarDate(value: Date | string | number, policy?: DigitPolicy): { gregorian: string; hijri: string; combined: string } {
  const gregorian = dateFormatter("gregory", { weekday: "long", day: "numeric", month: "long", year: "numeric" }, policy).format(new Date(value));
  const hijri = formatHijriDate(value, { day: "numeric", month: "long", year: "numeric" }, policy);
  return { gregorian, hijri, combined: `${gregorian} — ${hijri}` };
}

const CLOCK_RE = /^(\d{1,2}):(\d{2})$/;

/** وقتٌ "HH:MM" (كما في <KEY>_SCHEDULE) ⇒ عرضٌ محلّيٌّ بسياسةِ الأرقام؛ "24:00" ⇒ منتصفُ الليل. */
export function formatTime(value: string | Date, policy?: DigitPolicy): string {
  if (value instanceof Date) {
    return dateFormatter("gregory", { hour: "numeric", minute: "2-digit" }, policy).format(value);
  }
  const match = CLOCK_RE.exec(value.trim());
  if (!match) return toPolicyDigits(value, policy);
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  // يومٌ ثابتٌ بتوقيتِ UTC كي لا تنزاحَ الساعةُ: الوقتُ الجداريُّ هو المطلوبُ لا لحظةٌ زمنيّة.
  const clock = new Date(Date.UTC(2000, 0, 1, hour % 24, minute));
  return new Intl.DateTimeFormat(FORMAT_LOCALE, {
    numberingSystem: numberingSystem(policy),
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(clock);
}

function weekdayName(day: number): string {
  return new Intl.DateTimeFormat(FORMAT_LOCALE, { weekday: "long", timeZone: "UTC" })
    .format(new Date(Date.UTC(2000, 0, 2 + day)));
}

/** أيّامُ الأسبوعِ (0 = الأحد … 6 = السبت) ⇒ «السبت–الخميس» لنطاقٍ متّصلٍ أو قائمةٌ. */
export function formatWeekdays(days: readonly number[]): string {
  const unique = [...new Set(days.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))];
  if (unique.length === 0) return "";
  // ابحثْ عن بدايةِ نطاقٍ متّصلٍ دوريٍّ (السبت=6 ثمّ الأحد=0 …).
  const set = new Set(unique);
  for (const start of unique) {
    let length = 1;
    while (length < 7 && set.has((start + length) % 7)) length++;
    if (length === unique.length && length >= 3) {
      return `${weekdayName(start)}–${weekdayName((start + length - 1) % 7)}`;
    }
  }
  return formatList(unique.map(weekdayName));
}

/** «أ، ب، وج» — Intl.ListFormat إن وُجد؛ وإلّا ربطُ العربيّةِ والإنجليزيّةِ نفسُه، وفاصلةٌ لسائرِ اللغات. */
function formatList(items: string[]): string {
  const ListFormat = (Intl as { ListFormat?: new (locale: string, options: object) => { format(list: string[]): string } }).ListFormat;
  if (typeof ListFormat === "function") {
    return new ListFormat(FORMAT_LOCALE, { style: "long", type: "conjunction" }).format(items);
  }
  if (items.length < 2) return items.join("");
  if (FORMAT_LANGUAGE === "ar") return items.join(" و");
  const head = items.slice(0, -1).join(", ");
  if (FORMAT_LANGUAGE === "en") return `${head}${items.length > 2 ? "," : ""} and ${items[items.length - 1]}`;
  return `${head}, ${items[items.length - 1]}`;
}

/** «غدًا» / «tomorrow» — Intl.RelativeTimeFormat إن وُجد؛ وإلّا «+1» لسائرِ اللغات. */
function nextDayLabel(): string {
  const RelativeTimeFormat = (Intl as { RelativeTimeFormat?: new (locale: string, options: object) => { format(value: number, unit: string): string } }).RelativeTimeFormat;
  if (typeof RelativeTimeFormat === "function") {
    return new RelativeTimeFormat(FORMAT_LOCALE, { numeric: "auto" }).format(1, "day");
  }
  return FORMAT_LANGUAGE === "ar" ? "غدًا" : FORMAT_LANGUAGE === "en" ? "tomorrow" : "+1";
}

export interface OperatingHoursLike {
  open: string | null;
  close: string | null;
  days?: readonly number[];
}

/**
 * ساعاتُ العملِ من الجدولِ المكتوبِ (`<KEY>_SCHEDULE`): «السبت–الخميس 9:00 ص – 9:00 م»؛ الإغلاقُ "24:00"/"00:00" =
 * «منتصف الليل»؛ إغلاقٌ قبلَ الفتحِ (18:00–02:00) = «(اليوم التالي)» — لا يُعادُ تفسيرُ النثرِ ولا يُبنى وسمُ لغة.
 */
export function formatOperatingHours(spec: OperatingHoursLike, policy?: DigitPolicy): string {
  if (!spec.open || !spec.close) return "";
  const openMatch = CLOCK_RE.exec(spec.open.trim());
  const closeMatch = CLOCK_RE.exec(spec.close.trim());
  const openMinutes = openMatch ? Number(openMatch[1]) * 60 + Number(openMatch[2]) : null;
  const closeMinutes = closeMatch ? Number(closeMatch[1]) * 60 + Number(closeMatch[2]) : null;
  const midnight = closeMinutes === 24 * 60 || closeMinutes === 0;
  const nextDay = !midnight && openMinutes !== null && closeMinutes !== null && closeMinutes < openMinutes;
  const range = `${formatTime(spec.open, policy)} – ${formatTime(spec.close, policy)}${nextDay ? ` (${nextDayLabel()})` : ""}`;
  const days = spec.days?.length ? formatWeekdays(spec.days) : "";
  return days ? `${days} ${range}` : range;
}
