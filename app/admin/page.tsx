export const dynamic='force-dynamic';
import { desc } from 'drizzle-orm';
import { requireStaff } from '@/lib/staff-access';
import { openDb } from '@/lib/db';
import { repairRequests } from '@/lib/schema';
import { repairStatus } from '@/lib/constants';
import { formatNumber,formatDate,pagination } from '@/lib/format';
import { StatusBadge } from '@/components/status-badge';
import { RepairStatusForm } from '@/components/admin-controls';
import { Pager } from '@/components/pager';
export const metadata={title:'طلبات الإصلاح'};
const labels=['رقم الطلب','الاسم','الهاتف','المدينة','الجهاز','وصف العطل','التاريخ','الحالة','الإجراء'];
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){await requireStaff('/admin');const {page,limit,offset}=pagination((await searchParams).page,15);const rows=await (async()=>{const db=await openDb();return db.select().from(repairRequests).orderBy(desc(repairRequests.createdAt),desc(repairRequests.id)).limit(limit+1).offset(offset);})().catch(()=>null);
return <section className="stack" data-design-section="admin" data-project-use="use:fa9af73a-c1b2-4208-8b40-7dbdc1836b8d"><h1 className="text-heading-h2" data-design-type="heading-h2">طلبات الإصلاح</h1>{rows===null?<p className="surface notice-error" role="alert">تعذّر عرض الطلبات دابا.</p>:rows.length?<table className="admin-table" role="table"><thead role="rowgroup"><tr role="row">{labels.map(label=><th key={label} scope="col" role="columnheader">{label}</th>)}</tr></thead><tbody role="rowgroup">{rows.slice(0,limit).map(r=><tr key={r.id} role="row">{[<bdi key="id" dir="ltr" className="numeric">{formatNumber(r.id,{useGrouping:false})}</bdi>,<bdi key="name">{r.name}</bdi>,<bdi key="phone" dir="ltr" className="numeric">{r.phone}</bdi>,r.city,r.device,<span key="description" dir="auto">{r.description}</span>,<time key="date" dateTime={r.createdAt.toISOString()}>{formatDate(r.createdAt,{dateStyle:'medium'})}</time>,<StatusBadge key="state" status={r.status} label={repairStatus[r.status]} useId="use:15857b6a-7e7c-4406-b3df-026409c95c20"/>,<RepairStatusForm key="form" id={r.id} status={r.status}/>].map((value,i)=><td key={labels[i]} role="cell"><span className="cell-label" aria-hidden="true">{labels[i]}</span>{value}</td>)}</tr>)}</tbody></table>:<p className="surface">مازال ما وصل حتى طلب</p>}{rows&&<Pager path="/admin" page={page} more={rows.length>limit}/>}</section>}
