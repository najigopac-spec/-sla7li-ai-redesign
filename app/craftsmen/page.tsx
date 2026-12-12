export const dynamic='force-dynamic';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CraftsmenFilters } from '@/components/craftsmen-filters';
import { CraftsmanCard } from '@/components/craftsman-card';
import { Pager } from '@/components/pager';
import { cities,specialties,craftsmenEmpty,isOption } from '@/lib/constants';
import { listCraftsmen } from '@/lib/directory';
import { pagination } from '@/lib/format';
export const metadata={title:'الصنايعية',description:'دليل الصنايعية المعتمدين حسب المدينة والتخصص.'};
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){const query=await searchParams;const city=isOption(cities,query.city)?query.city:'';const specialty=isOption(specialties,query.specialty)?query.specialty:'';const {page,limit,offset}=pagination(query.page,24);const rows=await listCraftsmen({city,specialty,limit:limit+1,offset}).catch(()=>null);return <main className="site-container site-page stack" data-design-section="directory"><h1 className="text-display-h1" data-design-type="display-h1" data-project-use="use:130fcd3e-87b5-4dc4-be9e-bf482e481940">الصنايعية</h1><CraftsmenFilters key={`${city}/${specialty}`} city={city} specialty={specialty}/>{rows===null?<p className="surface notice-error" role="alert">تعذّر فتح الدليل دابا. المرجو المحاولة من جديد.</p>:<>{!rows.length?<div className="surface stack" data-project-use="use:6b09e021-35fd-471c-a452-fae4ce71bf27"><p data-project-use="use:db6275ee-a8bd-4d41-9ef9-f6ddeb9a2ef5">{craftsmenEmpty}</p><div><Button asChild variant="outline" className="site-button"><Link href="/craftsmen/register">سجّل كصنايعي</Link></Button></div></div>:<div className="directory-grid" data-few={rows.length<=2}>{rows.slice(0,limit).map(entry=><CraftsmanCard key={entry.id} entry={entry}/>)}</div>}<Pager path="/craftsmen" page={page} more={rows.length>limit} query={{city,specialty}}/></>}</main>}
