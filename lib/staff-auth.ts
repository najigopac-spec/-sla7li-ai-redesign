import { randomBytes,scrypt,timingSafeEqual } from 'node:crypto';
import { eq,lt } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { openDb } from './db';
import { staffSessions,staffUsers } from './schema';
import { authSessionCookieName,sessionLifetimeSeconds,staffCookieOptions } from './auth-cookie-policy';
import { sessionDigest } from './staff-access';
import { ensureDemoAccounts } from './demo-accounts';
import { assignDemoAccountRole,readDemoAccountRole } from './demo-account-roles';
const derive=(password:string,salt:string)=>new Promise<Buffer>((resolve,reject)=>scrypt(password,salt,64,(error,key)=>error?reject(error):resolve(key)));
export async function verifyStaffCredentials(email:string,password:string){if(password.length>256||email.length>254)return null;const db=await openDb();const [user]=await db.select().from(staffUsers).where(eq(staffUsers.email,email.trim().toLowerCase())).limit(1);const [salt,hash]=user?.passwordHash.split(':')??['00000000000000000000000000000000','0'.repeat(128)];const stored=Buffer.from(hash??'','hex');const derived=await derive(password,salt);return user&&stored.length===derived.length&&timingSafeEqual(derived,stored)?{id:user.id,email:user.email,role:user.role}:null;}
export async function prepareStaffAccounts(){await ensureDemoAccounts(assignDemoAccountRole,{signIn:({email,password})=>verifyStaffCredentials(email,password),async signUp({email,password}){const db=await openDb();const salt=randomBytes(16).toString('hex');const hash=await derive(password,salt);await db.insert(staffUsers).values({email:email.trim().toLowerCase(),passwordHash:`${salt}:${hash.toString('hex')}`}).onConflictDoNothing({target:staffUsers.email});},readRole:readDemoAccountRole});}
export async function startStaffSession(userId:string){const db=await openDb();const token=randomBytes(32).toString('base64url');const now=Date.now();await db.transaction(async tx=>{await tx.delete(staffSessions).where(lt(staffSessions.expiresAt,new Date(now)));await tx.insert(staffSessions).values({userId,tokenHash:sessionDigest(token),expiresAt:new Date(now+sessionLifetimeSeconds*1000)});});(await cookies()).set(authSessionCookieName,token,{...staffCookieOptions(),maxAge:sessionLifetimeSeconds});}
export async function endStaffSession(){const jar=await cookies();const token=jar.get(authSessionCookieName)?.value;if(token&&/^[A-Za-z0-9_-]{43}$/.test(token)){const db=await openDb();await db.delete(staffSessions).where(eq(staffSessions.tokenHash,sessionDigest(token)));}jar.set(authSessionCookieName,'',{...staffCookieOptions(),maxAge:0});}
