import Link from 'next/link';
import { Button } from '@/components/ui/button';
export default function Missing(){return <main className="site-container site-page stack prose-page"><h1 className="text-display-h1" data-design-type="display-h1">هاد الصفحة ما كايناش</h1><div><Button asChild className="site-button"><Link href="/craftsmen">الرجوع إلى دليل الصنايعية</Link></Button></div></main>}
