import { sql } from 'drizzle-orm';
import { guardPublicSubmission } from '@/lib/public-form-guard';
import { openDb } from '@/lib/db';
import { craftsmen,reviews } from '@/lib/schema';
import { directoryVisibility } from '@/lib/directory';
import { SAVE_ERROR,validateSubmission } from '@/lib/validation/submissions';
const PUBLIC_SUBMISSION={resource:'reviews',moderation:'review',rateLimit:{max:5,windowMs:60_000},honeypot:true} as const;
export async function POST(request:Request){const body=await request.json().catch(()=>null);const rejected=guardPublicSubmission(request,PUBLIC_SUBMISSION,body);if(rejected)return rejected;const {data,fields}=validateSubmission('review',body??{});if(Object.keys(fields).length)return Response.json({ok:false,error:fields.form??'المرجو مراجعة البيانات.',fields},{status:400});try{const db=await openDb();
 // The row lock makes public visibility and review creation one database operation.
 await db.insert(reviews).values({craftsmanId:sql`(select ${craftsmen.id} from ${craftsmen} where ${craftsmen.id} = ${data.craftsmanId} and ${directoryVisibility()} for share)`,authorName:data.name,rating:data.rating,comment:data.comment,status:'pending',submissionToken:data.submissionToken}).onConflictDoNothing({target:reviews.submissionToken});return Response.json({ok:true,mode:'real',message:'شكراً! تقييمك غادي يبان من بعد المراجعة.'},{status:201});}catch(error){const e=error as {code?:string;column?:string;cause?:{code?:string;column?:string}};if((e.code??e.cause?.code)==='23502'&&(e.column??e.cause?.column)==='craftsman_id')return Response.json({ok:false,error:'هاد الصفحة ما كايناش.'},{status:404});return Response.json({ok:false,error:SAVE_ERROR},{status:503});}}
