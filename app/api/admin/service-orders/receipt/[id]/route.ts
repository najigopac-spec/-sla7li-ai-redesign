import { eq } from 'drizzle-orm';
import { openDb } from '@/lib/db';
import { serviceOrders } from '@/lib/schema';
import { requireStaff } from '@/lib/staff-access';
import { isUuid } from '@/lib/validation/submissions';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  await requireStaff('/admin/service-orders');
  const { id } = await context.params;
  if (!isUuid(id)) return new Response('Not found', { status: 404 });
  const db = await openDb();
  const [row] = await db.select({ data: serviceOrders.depositReceiptData, mime: serviceOrders.depositReceiptMime, name: serviceOrders.depositReceiptName })
    .from(serviceOrders).where(eq(serviceOrders.id, id)).limit(1);
  if (!row?.data || !row.mime || !['image/jpeg', 'image/png', 'application/pdf'].includes(row.mime)) return new Response('Not found', { status: 404 });
  const bytes = Buffer.from(row.data, 'base64');
  return new Response(bytes, { headers: { 'Content-Type': row.mime, 'Content-Length': String(bytes.length), 'Content-Disposition': `inline; filename="${(row.name || 'receipt').replace(/[\r\n"\\]/g, '_')}"`, 'Cache-Control': 'private, no-store, max-age=0', 'X-Content-Type-Options': 'nosniff' } });
}
