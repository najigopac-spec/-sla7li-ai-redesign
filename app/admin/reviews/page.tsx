export const dynamic='force-dynamic';
import { desc,eq } from 'drizzle-orm';
import { Star } from 'lucide-react';
import { requireStaff } from '@/lib/staff-access';
import { openDb } from '@/lib/db';
import { craftsmen,reviews } from '@/lib/schema';
import { reviewStatus } from '@/lib/constants';
import { formatNumber,pagination } from '@/lib/format';
import { StatusBadge } from '@/components/status-badge';
import { ModerateRecord } from '@/components/admin-controls';
import { Pager } from '@/components/pager';
export const metadata={title:'التقييمات'};
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){await requireStaff('/admin/reviews');const {page,limit,offset}=pagination((await searchParams).page,15);const rows=await (async()=>{const db=await openDb();return db.select({id:reviews.id,author:reviews.authorName,craftsman:craftsmen.name,rating:reviews.rating,comment:reviews.comment,status:reviews.status}).from(reviews).innerJoin(craftsmen,eq(reviews.craftsmanId,craftsmen.id)).orderBy(desc(reviews.createdAt),desc(reviews.id)).limit(limit+1).offset(offset);})().catch(()=>null);
return <section className="stack" data-design-section="admin_reviews" data-project-use="use:eb2820ec-ee16-4f90-82f4-89ca2c0a73aa"><h1 className="text-heading-h2" data-design-type="heading-h2">التقييمات</h1>{rows===null?<p className="surface notice-error" role="alert">تعذّر عرض التقييمات دابا.</p>:rows.length?rows.slice(0,limit).map(row=><article className="surface admin-record" key={row.id}><div><h2 className="text-card-title" data-design-type="card-title"><bdi>{row.craftsman}</bdi></h2><StatusBadge status={row.status} label={reviewStatus[row.status]} useId="use:7f5bbabe-5a14-4554-a715-668762114482"/></div><div><p>صاحب التقييم: <bdi>{row.author}</bdi></p><p className="flex items-center gap-unit"><Star className="star" aria-hidden="true"/>{formatNumber(row.rating)} من {formatNumber(5)}</p></div><p dir="auto">{row.comment}</p><div className="field"><ModerateRecord kind="review" id={row.id} status="published" label="نشر"/><ModerateRecord kind="review" id={row.id} status="hidden" label="إخفاء" outline/></div></article>):<p className="surface">مازال ما وصل حتى تقييم.</p>}{rows&&<Pager path="/admin/reviews" page={page} more={rows.length>limit}/>}</section>}
