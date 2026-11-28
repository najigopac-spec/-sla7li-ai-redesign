// lib/ai.ts — مساعدُ الذكاءِ عبرَ codeyy (مُولَّدٌ تلقائيًّا — لا تعدّلْه يدويًّا).
// يستدعي نماذجَ الذكاءِ عبرَ بنيةِ codeyy: لا مفاتيحَ مزوّدٍ ولا SDK خارجيّ.
// الاستهلاكُ يُخصَمُ من رصيدِ حسابِك في codeyy. **استعملْه من الخادمِ فقط** (المفتاحُ سرّيّ).
// يفهمُ الصورَ أيضًا (وصفُها وقراءةُ النصِّ فيها): ضعْ جزءَ { type: "image", data } مع سؤالِك في content.

export type CodeyyModel = "codeyy-pro" | "codeyy-fast"; // pro=جودةٌ أعلى · fast=أسرعُ وأوفر؛ كلاهما يفهمُ الصور

/** صورةٌ مضمَّنة: data URL (مثلُ ناتجِ FileReader.readAsDataURL) أو base64 لملفٍّ مرفوع
 * (Buffer.from(await file.arrayBuffer()).toString("base64")) — JPEG/PNG/WebP/GIF، وعدّةُ صورٍ في رسالةٍ واحدةٍ تُحلَّلُ معًا. */
export type AIContentPart = { type: "text"; text: string } | { type: "image"; data: string };

export interface AskAIOptions {
  messages: { role: "user" | "assistant"; content: string | AIContentPart[] }[];
  system?: string;
  model?: CodeyyModel; // الافتراضيّ: codeyy-fast للنصّ، وcodeyy-pro حين تحملُ الرسائلُ صورة
  maxTokens?: number;
  idempotencyKey?: string;
  signal?: AbortSignal;
}

/** يرسلُ رسائلَ للنموذجِ عبرَ بوّابةِ codeyy ويعيدُ نصَّ الردِّ. يرمي عند الفشلِ (رصيد/حدّ/خطأ). */
export async function askAI(opts: AskAIOptions): Promise<string> {
  return (await askAIWithStatus(opts)).text;
}

/** Reads the gateway's output-limit signal alongside the text from the same request. */
export async function askAIWithStatus(opts: AskAIOptions): Promise<{ text: string; truncated?: boolean }> {
  const base = process.env.CODEYY_AI_URL;
  const key = process.env.CODEYY_AI_KEY;
  if (!base || !key) throw new Error("بوّابةُ الذكاءِ غيرُ مُهيّأةٍ (CODEYY_AI_URL/CODEYY_AI_KEY)");
  const hasImage = opts.messages.some((m) => Array.isArray(m.content) && m.content.some((p) => p.type === "image"));
  let requestKey = opts.idempotencyKey ?? crypto.randomUUID();
  if (!/^[A-Za-z0-9._-]{1,128}$/.test(requestKey) || requestKey.startsWith("sha256-")) {
    const bytes = new TextEncoder().encode(JSON.stringify(requestKey));
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    requestKey = "sha256-" + Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  }
  const res = await fetch(`${base}/messages`, {
    method: "POST",
    signal: opts.signal,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}`, "Idempotency-Key": requestKey },
    body: JSON.stringify({
      model: opts.model ?? (hasImage ? "codeyy-pro" : "codeyy-fast"),
      system: opts.system,
      messages: opts.messages,
      max_tokens: opts.maxTokens,
      include_output_status: true,
    }),
  });
  if (!res.ok) {
    const e = await res.json().catch(() => ({}));
    throw new Error((e && e.error) || `فشل طلبُ الذكاءِ (${res.status})`);
  }
  const data = (await res.json()) as { content?: string; truncated?: boolean };
  return { text: data.content ?? "", truncated: data.truncated };
}
