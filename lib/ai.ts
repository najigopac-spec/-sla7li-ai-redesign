
// lib/ai.ts — Gemini AI gateway (server-side)

export type CodeyyModel = "codeyy-pro" | "codeyy-fast";

export type AIContentPart =
  | { type: "text"; text: string }
  | { type: "image"; data: string };

export interface AskAIOptions {
  messages: {
    role: "user" | "assistant";
    content: string | AIContentPart[];
  }[];
  system?: string;
  model?: CodeyyModel;
  maxTokens?: number;
  idempotencyKey?: string;
  signal?: AbortSignal;
}

type GeminiResponse = {
  candidates?: {
    content?: {
      parts?: { text?: string }[];
    };
    finishReason?: string;
  }[];
  promptFeedback?: {
    blockReason?: string;
  };
  error?: {
    message?: string;
    status?: string;
  };
};

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models";

const GEMINI_MODELS: Record<CodeyyModel, string> = {
  "codeyy-pro": "gemini-3.8-flash",
  "codeyy-fast": "gemini-3.5-flash-lite",
};

function imageToPart(data: string) {
  const match = data.match(
    /^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]*)$/
  );

  const mimeType = match?.[1] ?? "image/jpeg";
  const imageData = match?.[2] ?? data;

  if (!imageData.trim()) {
    throw new Error("الصورة فارغة أو غير صالحة.");
  }

  return {
    inlineData: {
      mimeType,
      data: imageData,
    },
  };
}

function normalizeContents(opts: AskAIOptions) {
  if (!opts.messages.length) {
    throw new Error("خاصك ترسل رسالة واحدة على الأقل.");
  }

  if (opts.messages[opts.messages.length - 1].role !== "user") {
    throw new Error(
      "آخر رسالة خاصها تكون من المستخدم باش Gemini يجاوب."
    );
  }

  return opts.messages.map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts:
      typeof message.content === "string"
        ? [{ text: message.content }]
        : message.content.map((part) =>
            part.type === "text"
              ? { text: part.text }
              : imageToPart(part.data)
          ),
  }));
}

export async function askAI(
  opts: AskAIOptions
): Promise<string> {
  const result = await askAIWithStatus(opts);
  return result.text;
}

export async function askAIWithStatus(
  opts: AskAIOptions
): Promise<{ text: string; truncated?: boolean }> {
  const key = process.env.GEMINI_API_KEY;

  if (!key) {
    throw new Error(
      "Gemini API غير مهيأ. تحقق من GEMINI_API_KEY."
    );
  }

  const model = GEMINI_MODELS[opts.model ?? "codeyy-fast"];
  const maxTokens = opts.maxTokens ?? 2048;

  if (!Number.isInteger(maxTokens) || maxTokens <= 0) {
    throw new Error(
      "maxTokens خاصو يكون رقماً صحيحاً أكبر من صفر."
    );
  }

  const contents = normalizeContents(opts);
  const url = `${GEMINI_API_URL}/${model}:generateContent`;

  let response: Response;

  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": key,
      },
      body: JSON.stringify({
        ...(opts.system
          ? {
              systemInstruction: {
                parts: [{ text: opts.system }],
              },
            }
          : {}),
        contents,
        generationConfig: {
          maxOutputTokens: maxTokens,
        },
      }),
      signal: opts.signal,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.name === "AbortError" ||
        error.name === "TimeoutError")
    ) {
      throw error;
    }

    throw new Error(
      "تعذر الاتصال بخدمة Gemini. تحقق من الإنترنت وحاول مجدداً."
    );
  }

  const data = (await response
    .json()
    .catch(() => ({}))) as GeminiResponse;

  if (!response.ok) {
    throw new Error(
      data.error?.message ||
        `Gemini API error (${response.status})`
    );
  }

  if (data.promptFeedback?.blockReason) {
    throw new Error(
      `Gemini رفض الطلب بسبب قيود السلامة: ${data.promptFeedback.blockReason}`
    );
  }

  const candidate = data.candidates?.[0];

  const text = (candidate?.content?.parts ?? [])
    .map((part) => part.text ?? "")
    .join("")
    .trim();

  if (!text) {
    throw new Error(
      `Gemini returned an empty response. Finish reason: ${
        candidate?.finishReason ?? "UNKNOWN"
      }`
    );
  }

  return {
    text,
    truncated: candidate?.finishReason === "MAX_TOKENS",
  };
}
