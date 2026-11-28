export const dynamic='force-dynamic';
import { AdminNavigation } from '@/components/admin-controls';
export const metadata={title:'الإدارة',robots:{index:false,follow:false}};
export default function Layout({children}:{children:React.ReactNode}){return <main className="site-container site-page stack"><AdminNavigation/>{children}</main>}
