
import { guardPublicSubmission } from '@/lib/public-form-guard';
import { openDb } from '@/lib/db';
import { craftsmen } from '@/lib/schema';
import {
  SAVE_ERROR,
  validateSubmission
} from '@/lib/validation/submissions';

const PUBLIC_SUBMISSION = {
  resource: 'craftsman-registration',
  moderation: 'review',
  rateLimit: {
    max: 5,
    windowMs: 60_000
  },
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
    'registration',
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

    await db
      .insert(craftsmen)
      .values({
        name: data.name,
        city: data.city,

        // التخصص الأول للتوافق مع النظام القديم
        specialty: data.specialty,

        // جميع التخصصات المختارة
        specialties: data.specialties,

        phone: data.phone,
        bio: data.bio,
        status: 'pending',
        submissionToken: data.submissionToken
      })
      .onConflictDoNothing({
        target: craftsmen.submissionToken
      });

    return Response.json(
      {
        ok: true,
        mode: 'real',
        message: 'طلبك قيد المراجعة'
      },
      { status: 201 }
    );

  } catch (error) {
    const e = error as {
      code?: string;
      constraint?: string;
      cause?: {
        code?: string;
        constraint?: string;
      };
    };

    if (
      (e.code ?? e.cause?.code) === '23505' &&
      (e.constraint ?? e.cause?.constraint) ===
        'craftsman_active_phone_idx'
    ) {
      const message =
        'هذا الرقم مرتبط بطلب قيد المراجعة أو بصنايعي معتمد.';

      return Response.json(
        {
          ok: false,
          error: message,
          fields: { phone: message }
        },
        { status: 409 }
      );
    }

    return Response.json(
      {
        ok: false,
        error: SAVE_ERROR
      },
      { status: 503 }
    );
  }
}
