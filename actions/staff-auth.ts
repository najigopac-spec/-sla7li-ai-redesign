'use server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { guardPublicSubmission,publicRequestOrigin } from '@/lib/public-form-guard';
import { prepareStaffAccounts,verifyStaffCredentials,startStaffSession,endStaffSession } from '@/lib/staff-auth';
import { safeStaffDestination,STAFF_ROLE } from '@/lib/staff-access';
export async function signInStaff(_: {error?:string},form:FormData):Promise<{error?:string}>{const h=await headers();const request=new Request(publicRequestOrigin(new Request('http://localhost')), {headers:h});const rejected=guardPublicSubmission(request,{resource:'staff-login',moderation:'auto',rateLimit:{max:8,windowMs:60_000}},form);if(rejected)return {error:(await rejected.json()).error as string};const email=form.get('email'),password=form.get('password');if(typeof email!=='string'||typeof password!=='string'||!email.trim()||!password||email.length>254||password.length>256)return {error:'المرجو إدخال البريد الإلكتروني وكلمة المرور.'};try{await prepareStaffAccounts();const user=await verifyStaffCredentials(email,password);if(user?.role!==STAFF_ROLE)return {error:'البريد الإلكتروني أو كلمة المرور غير صحيحة.'};await startStaffSession(user.id);}catch{return {error:'تعذّر تسجيل الدخول الآن. المرجو المحاولة من جديد.'};}redirect(encodeURI(safeStaffDestination(form.get('next'))).replace(/%25(?=[0-9a-f]{2})/gi, "%"));}
export async function signOutStaff(){await endStaffSession();redirect('/');}
