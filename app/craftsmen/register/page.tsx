import { CraftsmanRegisterForm } from '@/components/craftsman-register-form';
export const dynamic='force-dynamic';
export const metadata={title:'سجّل كصنايعي',description:'أرسل طلب إدراجك في دليل الصنايعية المعتمدين.'};
export default function Page(){return <main className="site-container site-page form-page stack" data-design-section="register_form"><h1 className="text-display-h1" data-design-type="display-h1">سجّل كصنايعي</h1><CraftsmanRegisterForm/></main>}
