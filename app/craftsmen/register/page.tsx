
import { CraftsmanRegisterForm } from '@/components/craftsman-register-form';
import styles from './register.module.css';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'سجّل كصنايعي',
  description: 'أرسل طلب إدراجك في دليل الصنايعية المعتمدين.',
};

export default function Page() {
  return (
    <main
      className={`site-container site-page ${styles.page}`}
      data-design-section="register_form"
    >
      <header className={styles.intro}>
        <span className={styles.eyebrow}>🇲🇦 منصة صلّح لي</span>
        <h1>سجّل كصنايعي</h1>
        <p>
          سجّل خدماتك ومدينتك باش يقدرو الزبناء يلقاوك ويتواصلو معاك.
        </p>
      </header>

      <section className={styles.card}>
        <CraftsmanRegisterForm />
      </section>

      <p className={styles.note}>
        طلب التسجيل كيدوز للمراجعة قبل ما تبان بطاقتك في دليل الصنايعية.
      </p>
    </main>
  );
}
