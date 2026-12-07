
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

function imageToPart(data: string) {
  const match = data.match(
    /^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]*)$/
  );

  if (match) {
    return {
      inlineData: {
        mimeType: match[1],
        data: match[2],
      },
    };
  }

  return {
    inlineData: {
      mimeType: "image/jpeg",
      data,
    },
  };
}

export async function askAI(
  opts: AskAIOptions
): Promise<string> {
  return (await askAIWithStatus(opts)).text;
}

export async function askAIWithStatus(
  opts: AskAIOptions
): Promise<{ text: string; truncated?: boolean }> {
  const key = process.env.GEMINI_API_KEY;

  if (!key) {
    throw new Error("Gemini API غير مهيأ.");
  }

  const contents = opts.messages.map((message) => ({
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

  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": key,
      },
      body: JSON.stringify({
        systemInstruction: opts.system
          ? { parts: [{ text: opts.system }] }
          : undefined,
        contents,
        generationConfig: {
          maxOutputTokens: opts.maxTokens ?? 2048,
        },
      }),
      signal: opts.signal,
    }
  );

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      error?.error?.message || `Gemini API error (${response.status})`
    );
  }

  const data = await response.json();

  const text = (data.candidates?.[0]?.content?.parts ?? [])
    .map((part: { text?: string }) => part.text ?? "")
    .join("");

  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  return {
    text,
    truncated:
      data.candidates?.[0]?.finishReason === "MAX_TOKENS",
  };
}
