import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { formatNumber } from '@/lib/format';
export function Pager({path,page,more,query={}}:{path:string;page:number;more:boolean;query?:Record<string,string>}){if(page<=1&&!more)return null;return <nav aria-label="صفحات النتائج" className="button-row items-center">{page>1&&<Button asChild variant="outline" className="site-button"><Link href={{pathname:path,query:{...query,page:page-1}}}>السابقة</Link></Button>}<span>صفحة <bdi>{formatNumber(page)}</bdi></span>{more&&<Button asChild variant="outline" className="site-button"><Link href={{pathname:path,query:{...query,page:page+1}}}>التالية</Link></Button>}</nav>}
