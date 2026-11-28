import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { SafetyNote } from '@/components/safety-note';
import { formatNumber } from '@/lib/format';

const steps = [['اختار الجهاز','حدّد شنو عندك'],['وصف العطل','بالدارجة ولا بالعربية، وزيد تصويرة إلا بغيتي'],['خود التشخيص','تشخيص محتمل ونصائح السلامة، ومن بعد لقا صنايعي']];
export default function Home(){return <main className="site-container home">
<section className="hero" data-design-section="hero">
<div className="stack hero-copy"><h1 className="text-display-h1" data-design-type="display-h1" data-project-use="use:9ea8536e-5643-4657-b962-2b78bfe78e67">العطل عندك؟ الحل عندنا!</h1><p className="text-body" data-design-type="body" data-project-use="use:0d124f3a-d1b3-4c15-b932-379643a6e3fb">وصف لينا العطل بالدارجة وصيفط تصويرة، نعطيوك تشخيص محتمل ونصائح السلامة، ونعاونوك تلقى صنايعي فمدينتك.</p>
<div className="hero-actions" data-project-use="use:c6a06db8-ed2a-436a-a27d-d1511c605cf4">{[['/diagnose','شخّص العطل'],['/craftsmen','ابحث عن صنايعي'],['/craftsmen/register','سجّل كصنايعي']].map(([href,label],i)=><Button key={href} asChild variant={i===0?'default':'outline'} className="site-button"><Link href={href}>{label}</Link></Button>)}</div></div>
<div className="hero-media" data-project-use="use:608e7eba-9ae9-4935-88ef-342e8d6cc587"><Image data-project-use="use:4f50c2f8-a07d-49f1-93ed-310c59ec9b95" src="/a_polished_high_contrast_promotional_banner_in_a.png" fill priority sizes="(min-width:1024px) 45vw, 100vw" alt="أدوات إصلاح وجهاز منزلي على طاولة عمل مرتبة في ورشة" /></div>
</section>
<section className="stack home-steps" data-design-section="how_it_works"><h2 className="text-heading-h2" data-design-type="heading-h2" data-project-use="use:f1711761-e227-42f9-8879-c99bb74677f4">كيف يخدم</h2><ol className="step-grid" data-project-use="use:595525d5-d269-47b5-9cdc-2900791b70da" >{steps.map(([title,description],i)=><li className="surface step" key={title}><bdi className="step-number text-numeric-ltr" dir="ltr">{formatNumber(i+1)}</bdi><div><h3 className="text-card-title" data-design-type="card-title">{title}</h3><p>{description}</p></div></li>)}</ol></section>
<section data-design-section="safety"><SafetyNote useId="use:6c19e5b5-c0c8-4520-80b7-30898e2baf20" /></section>
</main>}
