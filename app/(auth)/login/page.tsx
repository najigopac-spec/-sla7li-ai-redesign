export const dynamic='force-dynamic';
import { redirect } from 'next/navigation';
import { StaffLoginForm } from '@/components/staff-login-form';
import { staffIdentity,safeStaffDestination,STAFF_ROLE } from '@/lib/staff-access';
export const metadata={title:'دخول الإدارة',robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){const next=safeStaffDestination((await searchParams).next);if((await staffIdentity().catch(()=>null))?.role===STAFF_ROLE)redirect(encodeURI(next).replace(/%25(?=[0-9a-f]{2})/gi, "%"));return <main className="site-container site-page login-page"><section className="surface stack" data-design-section="login_card"><h1 className="text-heading-h2" data-design-type="heading-h2" data-project-use="use:20f07fed-9dd1-468e-a6fb-326828ef86d9">دخول الإدارة</h1><div data-project-use="use:be6392ad-8cbc-447f-bdf5-aac0dd6e2ccd"><StaffLoginForm next={next}/></div></section></main>}
