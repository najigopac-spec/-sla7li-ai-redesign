export const dynamic='force-dynamic';
import { RepairRequestForm } from '@/components/repair-request-form';
import { DESCRIPTION_MAX,isOption } from '@/lib/constants';
import { devices } from '@/lib/service-catalog';
export const metadata={title:'اطلب إصلاح',description:'أرسل طلب إصلاح لفريق صلّح لي.'};
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){const query=await searchParams;const device=isOption(devices,query.device)?query.device:'';const description=typeof query.description==='string'?query.description.slice(0,DESCRIPTION_MAX):'';return <main className="site-container site-page form-page stack" data-design-section="request_form"><h1 className="text-display-h1" data-design-type="display-h1">اطلب إصلاح</h1><RepairRequestForm device={device} description={description}/></main>}
