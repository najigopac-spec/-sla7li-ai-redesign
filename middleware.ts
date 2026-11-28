import { NextRequest,NextResponse } from 'next/server';
import { authSessionCookieName } from '@/lib/auth-cookie-policy';
import { publicRequestOrigin } from '@/lib/public-form-guard';
export function middleware(request:NextRequest){if(request.cookies.has(authSessionCookieName))return NextResponse.next();const destination=new URL(`${request.nextUrl.basePath}/login`,publicRequestOrigin(request));destination.searchParams.set('next',request.nextUrl.pathname);return NextResponse.redirect(destination);}
export const config={matcher:['/admin/:path*']};
