/**
 * حارسُ مشاركاتِ الزوّارِ العامّةِ (تعليقات · مراجعات · تواصل · اشتراك · حجز…).
 *
 * يُستدعى داخلَ معالجِ POST **قبلَ أيِّ كتابةٍ** في قاعدةِ البيانات:
 *
 *   const PUBLIC_SUBMISSION = { resource: "comments", moderation: "review", honeypot: true } as const;
 *   export async function POST(request: Request) {
 *     const body = await request.json();
 *     const rejected = guardPublicSubmission(request, PUBLIC_SUBMISSION, body);
 *     if (rejected) return rejected;
 *     // … تحقّق من الحقول وحدّ أطوالها ثم أدرج صفًّا واحدًا (status: "pending" عند moderation: "review")
 *   }
 *
 * حماياتٌ حتميّةٌ بلا جلسةٍ (الزائرُ غيرُ مسجَّلٍ بالتعريف): حجمُ النصِّ المُرسَلِ (1MB؛ الملفّاتُ لا تُحسَب)، حقلُ honeypot خفيٌّ،
 * نفسُ الأصلِ (Sec-Fetch-Site/Origin)، وحدُّ معدّلٍ في الذاكرةِ لكلِّ IP+مورد.
 * لا يلمسُ قاعدةَ البيانات إطلاقًا.
 */

/** Public callbacks/redirects behind a proxy; usable by routes and Edge middleware. */
export function publicRequestOrigin(request: Request): string {
  const originOf = (value: string | undefined): string | null => {
    if (!value) return null;
    try {
      const url = new URL(value);
      return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password
        ? url.origin : null;
    } catch { return null; }
  };
  // Preview must win even when the project also has a production/custom domain.
  // Read at request time so a deployment/domain change cannot retain build values.
  const { CODEYY_PREVIEW_ORIGIN, NEXT_PUBLIC_SITE_URL, CODEYY_PUBLIC_ORIGIN, BETTER_AUTH_URL } = process.env;
  for (const value of [CODEYY_PREVIEW_ORIGIN, NEXT_PUBLIC_SITE_URL, CODEYY_PUBLIC_ORIGIN, BETTER_AUTH_URL]) {
    const origin = originOf(value?.trim());
    if (origin) return origin;
  }
  // Preserve the original request-origin fallback when configuration is absent.
  // Visitor-controlled forwarding/Host headers cannot supply callback authority.
  return new URL(request.url).origin;
}

/** Current platform runtime origins; custom domains keep the existing form policy. */
export function trustedPublicOrigins(): string[] {
  const { CODEYY_PREVIEW_ORIGIN, CODEYY_DEPLOY_ORIGIN, CODEYY_PREVIEW_LOOPBACK_ORIGIN } = process.env;
  return [CODEYY_PREVIEW_ORIGIN, CODEYY_DEPLOY_ORIGIN, CODEYY_PREVIEW_LOOPBACK_ORIGIN].flatMap((value, index) => {
    try {
      const url = new URL(value?.trim() ?? "");
      if ((url.protocol !== "https:" && url.protocol !== "http:") || url.username || url.password || url.host.includes("*")) return [];
      if (index === 2 && (url.protocol !== "http:" || url.hostname !== "127.0.0.1" || url.pathname !== "/" || url.search || url.hash)) return [];
      return [url.origin];
    } catch { return []; }
  });
}

export interface PublicSubmissionContract {
  /** اسمُ الموردِ كما في المقطعِ الأخيرِ من مسارِ الـAPI («comments»). */
  resource: string;
  /** "review" ⇒ يُخزَّنُ بحالةِ pending حتى يوافقَ المشرفُ · "auto" ⇒ يُنشَرُ فورًا. */
  moderation: "review" | "auto";
  /** الحدُّ الأقصى للإرسالاتِ لكلِّ IP في النافذةِ (افتراضيًّا 5 في الدقيقة). */
  rateLimit?: { max: number; windowMs: number };
  /** true ⇒ الحقلُ الخفيُّ اسمُه «website»؛ أو اسمُ حقلٍ مخصَّصٍ؛ false ⇒ بلا honeypot. */
  honeypot?: boolean | string;
}

export type PublicSubmissionRejectionReason = "honeypot" | "origin" | "rateLimit" | "size";

/** رسائلُ الرفضِ التي تصلُ الزائرَ — عربيّةٌ محايدةٌ بلا تفاصيلَ تقنيّةٍ. */
export const PUBLIC_SUBMISSION_MESSAGES: Readonly<Record<PublicSubmissionRejectionReason, string>> = {
  size: "حجم الإرسال أكبر من المسموح.",
  honeypot: "تعذّر قبول الإرسال.",
  origin: "الطلب مرفوض: المصدر غير مسموح.",
  rateLimit: "تجاوزت الحدّ المسموح من الإرسالات، حاول مرة أخرى بعد قليل.",
};

const DEFAULT_RATE_LIMIT = { max: 5, windowMs: 60_000 } as const;
const DEFAULT_HONEYPOT_FIELD = "website";
export const HONEYPOT_FIELD = DEFAULT_HONEYPOT_FIELD;
const MAX_TRACKED_KEYS = 5_000;

const hits = new Map<string, { count: number; resetAt: number }>();

/** ردُّ رفضٍ موحَّدٌ بالعربيّة (يُستعمَلُ داخليًّا ويُصدَّرُ لمن يريدُ رفضًا إضافيًّا بنفسِ الشكل). */
export function rejectPublicSubmission(
  reason: PublicSubmissionRejectionReason,
  status: number,
  headers?: Record<string, string>,
): Response {
  return Response.json(
    { ok: false, error: PUBLIC_SUBMISSION_MESSAGES[reason] },
    { status, headers },
  );
}

function clientIp(request: Request): string {
  // The platform's edge proxy appends the peer address. Prefixes are untrusted.
  // With no proxy assertion, share the unknown bucket; do not trust client x-real-ip.
  return request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
}

/** The usual Next.js body limit (1 MB) for submitted text; normal forms always fit. */
export const PUBLIC_FORM_MAX_BYTES = 1_048_576;

/** Measure submitted text (JSON keys/values, FormData text fields and their names), independently
 * of client-controlled Content-Length. Uploaded files (CV, photo) are not text and never count.
 * Iterative: any nesting the parser accepted is measured without recursion. */
function publicFormBodyBytes(body: unknown): number {
  const encoder = new TextEncoder();
  const text = (value: string) => encoder.encode(value).byteLength;
  let size = 0;
  if (typeof FormData !== "undefined" && body instanceof FormData) {
    for (const [name, value] of body.entries()) {
      if (typeof value === "string") size += text(name) + text(value);
    }
    return size;
  }
  const seen = new Set<object>();
  const pending: unknown[] = [body];
  while (pending.length > 0 && size <= PUBLIC_FORM_MAX_BYTES) {
    const value = pending.pop();
    if (typeof value === "string") size += text(value);
    else if (typeof value === "number" || typeof value === "boolean") size += String(value).length;
    else if (value && typeof value === "object" && !seen.has(value)) {
      seen.add(value);
      if (Array.isArray(value)) for (const item of value) pending.push(item);
      else for (const [key, item] of Object.entries(value)) { size += text(key); pending.push(item); }
    }
  }
  return size;
}

function hostOf(value: string | null): string {
  if (!value) return "";
  try {
    const url = value.includes("://") ? new URL(value) : new URL(`//${value}`, "https://localhost");
    return url.host.toLowerCase();
  } catch {
    return "";
  }
}

function originOf(value: string | null): string | null {
  if (!value) return null;
  try { return new URL(value).origin; } catch { return null; }
}

/** قبول السياسة القائمة أو أحد أصول المشروع الموثوقة؛ الإعداد يضيف قبولًا فقط. */
function isSameOrigin(request: Request): boolean {
  if (trustedPublicOrigins().includes(originOf(request.headers.get("origin")) ?? "")) return true;
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite) return fetchSite !== "cross-site";
  const origin = request.headers.get("origin");
  if (!origin) return true; // بلا Origin (لا متصفّح): يحكمُه حدُّ المعدّل.
  const originHost = hostOf(origin);
  if (!originHost) return false;
  const candidates = [
    hostOf(request.headers.get("x-forwarded-host")),
    hostOf(request.headers.get("host")),
    hostOf(request.url),
  ];
  return candidates.some((host) => host && host === originHost);
}

function honeypotTripped(body: unknown, field: string): boolean {
  if (!body) return false;
  if (typeof FormData !== "undefined" && body instanceof FormData) {
    const value = body.get(field);
    return typeof value === "string" && value.trim().length > 0;
  }
  if (typeof body !== "object") return false;
  const value = (body as Record<string, unknown>)[field];
  return typeof value === "string" ? value.trim().length > 0 : Boolean(value);
}

/** يعيدُ ثواني الانتظارِ عندَ تجاوزِ الحدِّ، أو null عندَ القبول. */
function rateLimitRetryAfter(key: string, limit: { max: number; windowMs: number }): number | null {
  const now = Date.now();
  if (hits.size > MAX_TRACKED_KEYS) hits.clear();
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + limit.windowMs });
    return null;
  }
  entry.count += 1;
  if (entry.count <= limit.max) return null;
  return Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
}

/**
 * يعيدُ `Response` رفضٍ جاهزًا للإرجاعِ كما هو، أو `null` عندَ القبول.
 * `body` هو جسمُ الطلبِ بعدَ قراءتِه (JSON أو FormData) — يُمرَّرُ لأنّ الجسمَ يُقرأُ مرّةً واحدةً.
 */
export function guardPublicSubmission(
  request: Request,
  contract: PublicSubmissionContract,
  body?: unknown,
): Response | null {
  if (publicFormBodyBytes(body) > PUBLIC_FORM_MAX_BYTES) return rejectPublicSubmission("size", 413);
  const honeypotField = contract.honeypot === false
    ? null
    : typeof contract.honeypot === "string" && contract.honeypot.trim()
      ? contract.honeypot.trim()
      : DEFAULT_HONEYPOT_FIELD;
  if (honeypotField && honeypotTripped(body, honeypotField)) {
    return rejectPublicSubmission("honeypot", 400);
  }
  if (!isSameOrigin(request)) {
    return rejectPublicSubmission("origin", 403);
  }
  const limit = contract.rateLimit && contract.rateLimit.max > 0 && contract.rateLimit.windowMs > 0
    ? contract.rateLimit
    : DEFAULT_RATE_LIMIT;
  const retryAfter = rateLimitRetryAfter(`${contract.resource}:${clientIp(request)}`, limit);
  if (retryAfter !== null) {
    return rejectPublicSubmission("rateLimit", 429, { "Retry-After": String(retryAfter) });
  }
  return null;
}

// ─── compatibility helpers kept from the Q1 contract (checkPublicFormRequest(req, body)) ───
/**
 * حارسُ النماذجِ العامّة (honeypot + حدُّ معدّلٍ لكلِّ IP + نفسُ الأصل) — يُستدعى في أوّلِ معالجِ
 * POST تحتَ app/api/public/** قبلَ التحقّقِ والإدراج. **ليس فحصَ جلسةٍ** ولا يقرأُ قاعدةَ البيانات
 * (الذاكرةُ فقط) فلا يخالفُ عقدَ السطحِ العامِّ (إدراجٌ فقط، بلا session).
 *
 * الاستعمال:
 *   const body = await req.json();
 *   const guard = checkPublicFormRequest(req, body);
 *   if (!guard.ok) return NextResponse.json(guard.body, { status: guard.status });
 *   // …التحقّق ثمّ db.insert(table).values({…}) داخلَ المعالجِ نفسِه
 *
 * وفي النموذج: حقلٌ مخفيٌّ باسمِ HONEYPOT_FIELD (autocomplete="off" tabIndex={-1} aria-hidden) يبقى فارغًا.
 * حدودُ المعدّلِ لكلِّ عمليّةٍ لا لكلِّ مشروع: سلوكٌ مقيَّدٌ (تكرارٌ آليّ) لا حجمٌ مقيَّد.
 */



export interface PublicFormGuardOptions {
  /** طلباتٌ لكلِّ IP في النافذة (الافتراض 8). */
  limit?: number;
  /** النافذةُ بالمللي ثانية (الافتراض دقيقة). */
  windowMs?: number;
  honeypotField?: string;
  /** أصولٌ إضافيّةٌ مسموحةٌ (دومينُ الإنتاجِ عندَ التقديمِ خلفَ بروكسي). */
  allowedOrigins?: readonly string[];
}

export type PublicFormGuardResult =
  | { ok: true }
  | { ok: false; status: number; reason: "honeypot" | "rate_limited" | "cross_origin" | "size"; body: { ok: boolean; error?: string } };

const hitsCompat = new Map<string, number[]>();

function clientKey(req: Request): string {
  return clientIp(req);
}

function hostOfCompat(value: string | null): string | null {
  if (!value) return null;
  try {
    return new URL(value).host.toLowerCase();
  } catch {
    return null;
  }
}

/** سياسة Origin/Referer القائمة، مضافًا إليها أصول المشروع الموثوقة. */
export function isSameOriginCompat(req: Request, allowedOrigins: readonly string[] = []): boolean {
  const origin = hostOfCompat(req.headers.get("origin")) ?? hostOfCompat(req.headers.get("referer"));
  if (!origin) return true;
  const requestHost = (req.headers.get("x-forwarded-host") || req.headers.get("host") || hostOfCompat(req.url) || "")
    .split(",")[0]!.trim().toLowerCase();
  if (origin === requestHost) return true;
  return allowedOrigins.some((allowed) => hostOfCompat(allowed) === origin || allowed.toLowerCase() === origin)
    || trustedPublicOrigins().includes(originOf(req.headers.get("origin")) ?? originOf(req.headers.get("referer")) ?? "");
}

/** يسجّلُ ضربةً لهذا العميلِ ويعيدُ true إن تجاوزَ الحدَّ داخلَ النافذة. */
export function isRateLimited(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  const recent = (hitsCompat.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hitsCompat.set(key, recent);
  if (hitsCompat.size > 5000) {
    for (const [k, times] of hitsCompat) if (times.every((t) => now - t >= windowMs)) hitsCompat.delete(k);
  }
  return recent.length > limit;
}

export function checkPublicFormRequest(
  req: Request,
  body: Record<string, unknown> | FormData | null | undefined,
  options: PublicFormGuardOptions = {},
): PublicFormGuardResult {
  if (publicFormBodyBytes(body) > PUBLIC_FORM_MAX_BYTES) {
    return { ok: false, status: 413, reason: "size", body: { ok: false, error: PUBLIC_SUBMISSION_MESSAGES.size } };
  }
  const honeypotField = options.honeypotField ?? HONEYPOT_FIELD;
  const trap = typeof FormData !== "undefined" && body instanceof FormData
    ? body.get(honeypotField) : (body as Record<string, unknown> | null | undefined)?.[honeypotField];
  if (typeof trap === "string" && trap.trim().length > 0) {
    // روبوتٌ ملأَ الحقلَ المخفيَّ: نجاحٌ صامتٌ بلا إدراجٍ (لا نعلّمُه).
    return { ok: false, status: 200, reason: "honeypot", body: { ok: true } };
  }
  if (!isSameOriginCompat(req, options.allowedOrigins ?? [])) {
    return { ok: false, status: 403, reason: "cross_origin", body: { ok: false, error: "تعذّر قبول الطلب من هذا المصدر." } };
  }
  if (isRateLimited(clientKey(req), options.limit ?? 8, options.windowMs ?? 60_000)) {
    return { ok: false, status: 429, reason: "rate_limited", body: { ok: false, error: "وصلتنا طلباتٌ كثيرة، نرجو المحاولة بعد قليل." } };
  }
  return { ok: true };
}
