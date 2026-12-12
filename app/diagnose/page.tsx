import { DiagnoseForm } from '@/components/diagnose-form';
import { PreviewOnly } from '@/components/preview-only';
import { diagnosisStatus } from '@/lib/diagnosis/adapter';
import { modes } from '@/lib/diagnosis/types';
export const dynamic='force-dynamic';
export const metadata={title:'شخّص العطل',description:'وصف العطل بالدارجة مع صورة اختيارية لمعرفة الأسباب المحتملة ونصائح السلامة.'};
export default function Page(){const {mode,message}=diagnosisStatus();return <main className="site-container site-page form-page stack" data-design-section="diagnose"><h1 className="text-display-h1" data-design-type="display-h1">شخّص العطل</h1><DiagnoseForm endpoint={`${process.env.PREVIEW_BASE_PATH??''}/api/diagnose`} initialMode={mode} initialMessage={message} demoNotice={<PreviewOnly>{modes.demo}</PreviewOnly>}/></main>}
