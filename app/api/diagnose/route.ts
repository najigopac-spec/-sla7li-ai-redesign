
import { analyzeDiagnosis, diagnosisStatus } from '@/lib/diagnosis/adapter';
import { ANALYSIS_ERROR, IMAGE_ERROR } from '@/lib/diagnosis/types';
import { diagnosisFields } from '@/lib/validation/diagnosis';
import { guardPublicSubmission } from '@/lib/public-form-guard';

export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json(diagnosisStatus(), {
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function POST(request: Request) {
  const fail = (
    error: string,
    status: number,
    fields?: Record<string, string>
  ) =>
    Response.json(
      { ok: false, error, mode: diagnosisStatus().mode, fields },
      { status }
    );

  const denied = guardPublicSubmission(request, {
    resource: 'diagnose',
    moderation: 'auto',
    rateLimit: { max: 5, windowMs: 60_000 },
    honeypot: false,
  });

  if (denied) return denied;

  try {
    const reader = request.body?.getReader();
    if (!reader) return fail(ANALYSIS_ERROR, 400);

    const decoder = new TextDecoder();
    let text = '';
    let size = 0;

    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;

      size += value.byteLength;

      if (size > 2_000_000) {
        await reader.cancel();
        return fail(IMAGE_ERROR, 413);
      }

      text += decoder.decode(value, { stream: true });
    }

    text += decoder.decode();

    let input;
    try {
      input = JSON.parse(text);
    } catch {
      return fail(ANALYSIS_ERROR, 400);
    }

    const fields = diagnosisFields(
      input?.device,
      input?.description
    );

    const image = input?.image;

    if (image !== undefined) {
      const match =
        typeof image === 'string' &&
        /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(image);

      const bytes = match
        ? Buffer.from(match[2], 'base64')
        : null;

      if (
        !match ||
        !bytes ||
        bytes.length > 1_400_000 ||
        bytes.length < 16 ||
        !(
          match[1] === 'jpeg'
            ? bytes[0] === 255 &&
              bytes[1] === 216 &&
              bytes[2] === 255
            : match[1] === 'png'
              ? bytes.subarray(0, 8).equals(
                  Buffer.from('89504e470d0a1a0a', 'hex')
                )
              : bytes.toString('ascii', 0, 4) === 'RIFF' &&
                bytes.toString('ascii', 8, 12) === 'WEBP'
        )
      ) {
        fields.image = IMAGE_ERROR;
      }
    }

    if (Object.keys(fields).length) {
      return fail('راجع مدخلات التحليل.', 400, fields);
    }

    const result = await analyzeDiagnosis({
      device: input.device,
      description: input.description.trim(),
      image,
    });

    return Response.json(result, {
      status: result.ok ? 200 : 503,
    });
  } catch (error) {
    console.error(
      '[api/diagnose] Error:',
      error instanceof Error ? error.message : error
    );

    return fail(ANALYSIS_ERROR, 502);
  }
}
