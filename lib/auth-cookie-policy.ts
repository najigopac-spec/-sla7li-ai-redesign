export const authSessionCookieName='sla7li_staff_session';
export const sessionLifetimeSeconds=60*60*12;
export function staffCookieOptions(){const origin=process.env.CODEYY_PREVIEW_ORIGIN||process.env.NEXT_PUBLIC_SITE_URL||process.env.CODEYY_PUBLIC_ORIGIN;const secure=origin?origin.startsWith('https:'):process.env.NODE_ENV==='production';const partitioned=secure&&process.env.CODEYY_PREVIEW_MODE==='true';return {httpOnly:true,secure,path:'/',sameSite:partitioned?'none' as const:'lax' as const,partitioned};}
