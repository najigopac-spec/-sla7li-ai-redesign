'use client';
import { useEffect,useRef,useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { House, ScanSearch, Wrench, ClipboardList } from 'lucide-react';
const tabs = [{href:'/',label:'الرئيسية',Icon:House},{href:'/diagnose',label:'شخّص',Icon:ScanSearch},{href:'/craftsmen',label:'الصنايعية',Icon:Wrench},{href:'/request',label:'اطلب',Icon:ClipboardList}];
export function MobileTabBar(){const path=usePathname();const bar=useRef<HTMLElement>(null);const [height,setHeight]=useState<number>();useEffect(()=>{if(!bar.current)return;const node=bar.current;const observer=new ResizeObserver(()=>setHeight(node.getBoundingClientRect().height));observer.observe(node);return ()=>observer.disconnect()},[]);return <div className="mobile-bar-space" style={{blockSize:height}}><nav ref={bar} className="mobile-bar" aria-label="التنقّل السريع">{tabs.map(({href,label,Icon})=><Link key={href} href={href} aria-current={path===href || (href!=='/'&&path.startsWith(href+'/'))?'page':undefined}><Icon aria-hidden="true"/>{label}</Link>)}</nav></div>}
