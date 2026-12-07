
import { sql } from 'drizzle-orm';
import { guardPublicSubmission } from '@/lib/public-form-guard';
import { openDb } from '@/lib/db';
import {
  ensureCraftsmanAuthTables,
  hashCraftsmanPassword
} from '@/lib/craftsman-auth';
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
    await ensureCraftsmanAuthTables();

    const db = await openDb();

    const passwordHash = await hashCraftsmanPassword(
      data.password
    );

    await db.execute(sql`
      INSERT INTO craftsman (
        name,
        city,
        specialty,
        specialties,
        phone,
        bio,
        status,
        submission_token,
        password_hash
      )
      VALUES (
        ${data.name},
        ${data.city},
        ${data.specialty},
        ${data.specialties}::text[],
        ${data.phone},
        ${data.bio},
        'pending',
        ${data.submissionToken},
        ${passwordHash}
      )
      ON CONFLICT (submission_token) DO NOTHING
    `);

    return Response.json(
      {
        ok: true,
        mode: 'real',
        message: 'طلبك تسجل بنجاح، وغادي يبقى قيد المراجعة حتى توافق عليه الإدارة.'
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
