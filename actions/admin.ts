'use server';
import { revalidatePath } from 'next/cache';
import { eq } from 'drizzle-orm';
import { requireStaff } from '@/lib/staff-access';
import { openDb } from '@/lib/db';
import { repairRequests,craftsmen,reviews } from '@/lib/schema';
import { repairStatus,craftsmanStatus,reviewStatus,isOption } from '@/lib/constants';
import { isUuid,SAVE_ERROR } from '@/lib/validation/submissions';
export async function updateAdminRecord(_: {error?:string;message?:string},form:FormData):Promise<{error?:string;message?:string}>{
 const kind=form.get('kind');const destination=kind==='craftsman'?'/admin/craftsmen':kind==='review'?'/admin/reviews':'/admin';await requireStaff(destination);
 const id=form.get('id'),status=form.get('status');let message:string;
 try{const db=await openDb();
 if(kind==='repair'&&typeof id==='string'&&/^\d{1,10}$/.test(id)&&Number(id)<=2147483647&&isOption(Object.keys(repairStatus),status)){const selected=status as keyof typeof repairStatus;const [row]=await db.update(repairRequests).set({status:selected}).where(eq(repairRequests.id,Number(id))).returning({status:repairRequests.status});if(!row)return {error:'هذا الطلب غير موجود.'};message=repairStatus[row.status];}
 else if(kind==='craftsman'&&isUuid(id)&&(status==='approved'||status==='rejected')){const [row]=await db.update(craftsmen).set({status}).where(eq(craftsmen.id,id)).returning({status:craftsmen.status});if(!row)return {error:'هذا التسجيل غير موجود.'};message=craftsmanStatus[row.status];revalidatePath('/craftsmen');revalidatePath(`/craftsmen/${id}`);}
 else if(kind==='review'&&isUuid(id)&&(status==='published'||status==='hidden')){const [row]=await db.update(reviews).set({status}).where(eq(reviews.id,id)).returning({status:reviews.status,craftsmanId:reviews.craftsmanId});if(!row)return {error:'هذا التقييم غير موجود.'};message=reviewStatus[row.status];revalidatePath('/craftsmen');revalidatePath(`/craftsmen/${row.craftsmanId}`);}
 else return {error:'المرجو اختيار حالة متاحة.'};
 }catch(error){const e=error as {code?:string;cause?:{code?:string}};return {error:(e.code??e.cause?.code)==='23505'?'يوجد تسجيل نشط مرتبط برقم التواصل نفسه.':SAVE_ERROR};}
 revalidatePath(destination);return {message};
}
