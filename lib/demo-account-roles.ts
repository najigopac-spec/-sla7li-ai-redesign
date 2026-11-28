// Application-owned hook, called only after the managed credential is proved.
// Implement the app's idempotent role/profile assignment here. The default
// supports ordinary authenticated accounts and never grants admin privileges.
import { and,eq } from 'drizzle-orm';
import { openDb } from './db';
import { staffUsers } from './schema';
import { STAFF_ROLE, STAFF_ACTOR } from './staff-access';
const managedRole=(role:string)=>role===STAFF_ROLE||role===STAFF_ACTOR ? STAFF_ROLE : null;
export async function assignDemoAccountRole(identity: { userId: string; email: string; role: string }): Promise<void> {
  const role=managedRole(identity.role); if(!role)return;
  const db=await openDb(); await db.update(staffUsers).set({role}).where(and(eq(staffUsers.id,identity.userId),eq(staffUsers.email,identity.email.toLowerCase())));
}
// OWNER_PROD_ACCOUNTS_V1: optional reader for the published site. After assignDemoAccountRole, read
// the app's stored record for identity.userId (from your schema, never the request or a session)
// and return identity.role when that record reflects it; otherwise return null (nothing is claimed).
export async function readDemoAccountRole(identity: { userId: string; email: string; role: string }): Promise<string | null> { const role=managedRole(identity.role);if(!role)return null;const db=await openDb();const [row]=await db.select({role:staffUsers.role}).from(staffUsers).where(eq(staffUsers.id,identity.userId)).limit(1);return row?.role===role?identity.role:null; }
