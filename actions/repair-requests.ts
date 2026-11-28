'use server';
import { eq } from 'drizzle-orm';
import { openDb } from '@/lib/db';
import { repairRequests } from '@/lib/schema';
import { isUuid,SAVE_ERROR } from '@/lib/validation/submissions';
export async function readRepairReceipt(token:unknown){if(!isUuid(token))return {ok:false as const,error:SAVE_ERROR};try{const db=await openDb();const [row]=await db.select({id:repairRequests.id}).from(repairRequests).where(eq(repairRequests.submissionToken,token)).limit(1);return row?{ok:true as const,mode:'real' as const,id:row.id,message:'توصلنا بطلبك'}:{ok:false as const,error:SAVE_ERROR};}catch{return {ok:false as const,error:SAVE_ERROR};}}
