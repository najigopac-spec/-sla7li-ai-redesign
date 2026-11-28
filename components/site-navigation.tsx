/* codeyy phone-menu v1 b0bbfa356f22441c7b8a362069a27459cd2abb5a920b89098643c2fbc21ffa6f */
"use client";

import Link from "next/link";
import { usePathname } from 'next/navigation';

export const serviceLinks = [['/','الرئيسية'],['/diagnose','شخّص العطل'],['/craftsmen','الصنايعية'],['/request','اطلب إصلاح'],['/craftsmen/register','سجّل كصنايعي']];

export function SiteNavigation(){const path=usePathname(); return <nav className="desktop-nav" aria-label="التنقّل الرئيسي">{serviceLinks.map(([href,label])=><Link key={href} href={href} aria-current={path===href || (href==='/craftsmen' && path.startsWith('/craftsmen/') && path!=='/craftsmen/register')?'page':undefined}>{label}</Link>)}</nav>;}
