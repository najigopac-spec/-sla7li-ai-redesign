
import { askAIWithStatus, type AIContentPart } from '@/lib/ai';
import { uncertaintyLabels } from '@/lib/constants';
import { diagnosisPrompt } from './prompt';
import { modes, type Diagnosis, type DiagnosisInput, type Mode } from './types';

const tips = [
  'افصل الجهاز عن الكهرباء إذا كان ذلك آمناً.',
  'استعن بصنايعي مختص قبل فتح الجهاز.',
];

export function diagnosisStatus() {
  const mode: Mode = process.env.GEMINI_API_KEY
    ? 'real'
    : process.env.CODEYY_PREVIEW_MODE === 'true'
      ? 'demo'
      : 'unavailable';

  return { mode, message: modes[mode] };
}

const forbidden =
  /[\p{N}\p{Sc}]|درهم|دولار|يورو|ريال|سعر|أسعار|اثمان|أثمان|تكلفة|ثمن|تقدير مالي|مؤكد|بالتأكيد|حتما|حتم[اً]|بلا شك|قطع[اً]|لا شك|حتماً|\b(?:cost|price|dh|mad|certain|definitely)\b/iu;

function safeText(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    value.length <= 240 &&
    !forbidden.test(value.normalize('NFKC'))
  );
}

export function parseDiagnosis(raw: string): Diagnosis {
  const v = JSON.parse(
    raw.trim().replace(/^```(?:json)?\s*|\s*```$/g, '')
  );

  if (
    !v ||
    !safeText(v.likely_diagnosis) ||
    !/^(قد |ربما |من المحتمل )/.test(v.likely_diagnosis) ||
    !Array.isArray(v.possible_causes) ||
    !v.possible_causes.length ||
    v.possible_causes.length > 5 ||
    !v.possible_causes.every(safeText) ||
    typeof v.uncertainty !== 'string' ||
    !Object.hasOwn(uncertaintyLabels, v.uncertainty) ||
    !Array.isArray(v.safety_tips) ||
    !v.safety_tips.length ||
    v.safety_tips.length > 2 ||
    !v.safety_tips.every(
      (tip: unknown) => typeof tip === 'string' && tips.includes(tip)
    )
  ) {
    throw new Error('INVALID_DIAGNOSIS');
  }

  return {
    likely_diagnosis: v.likely_diagnosis,
    possible_causes: v.possible_causes,
    uncertainty: v.uncertainty,
    safety_tips: v.safety_tips,
  };
}

export async function analyzeDiagnosis(
  input: DiagnosisInput,
  transport = askAIWithStatus
) {
  const status = diagnosisStatus();

  if (status.mode === 'unavailable') {
    return { ...status, ok: false as const };
  }

  if (status.mode === 'demo') {
    return {
      ...status,
      ok: true as const,
      result: {
        likely_diagnosis: 'قد يكون الخلل مرتبطاً بتغذية الجهاز بالكهرباء.',
        possible_causes: ['انقطاع التغذية عن الجهاز'],
        uncertainty: 'high',
        safety_tips: tips,
      } satisfies Diagnosis,
    };
  }

  const content: AIContentPart[] = [
    {
      type: 'text',
      text: JSON.stringify({
        device: input.device,
        description: input.description,
      }),
    },
  ];

  if (input.image) {
    content.push({ type: 'image', data: input.image });
  }

  const response = await transport({
    model: 'codeyy-pro',
    system: diagnosisPrompt,
    messages: [{ role: 'user', content }],
    maxTokens: 900,
    signal: AbortSignal.timeout(30000),
  });

  if (response.truncated) {
    throw new Error('TRUNCATED');
  }

  return {
    ...status,
    ok: true as const,
    result: parseDiagnosis(response.text),
  };
}
