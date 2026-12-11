
import { guardPublicSubmission } from '@/lib/public-form-guard';
import { openDb } from '@/lib/db';
import { repairRequests } from '@/lib/schema';
import {
  SAVE_ERROR,
  validateSubmission
} from '@/lib/validation/submissions';

const PUBLIC_SUBMISSION = {
  resource: 'repair-request',
  moderation: 'auto',
  rateLimit: { max: 5, windowMs: 60_000 },
  honeypot: true
} as const;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  const rejected = guardPublicSubmission(
    request,
    PUBLIC_SUBMISSION,
    body
  );

  if (rejected) return rejected;

  const { data, fields } = validateSubmission(
    'repair',
    body ?? {}
  );

  if (Object.keys(fields).length) {
    return Response.json(
      {
        ok: false,
        error: 'المرجو مراجعة البيانات.',
        fields
      },
      { status: 400 }
    );
  }

  try {
    const db = await openDb();

    const [row] = await db
      .insert(repairRequests)
      .values({
        name: data.name,
        phone: data.phone,
        city: data.city,
        device: data.device,
        description: data.description,
        status: 'new',
        submissionToken: data.submissionToken
      })
      .onConflictDoNothing({
        target: repairRequests.submissionToken
      })
      .returning({ id: repairRequests.id });

    if (!row) {
      return Response.json(
        {
          ok: false,
          replay: true,
          error: 'سبق إرسال هذا الطلب.'
        },
        { status: 409 }
      );
    }

    return Response.json(
      {
        ok: true,
        mode: 'real',
        id: row.id,
        message: 'توصلنا بطلبك'
      },
      { status: 201 }
    );
  } catch {
    return Response.json(
      { ok: false, error: SAVE_ERROR },
      { status: 503 }
    );
  }
}
