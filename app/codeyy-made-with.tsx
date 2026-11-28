import styles from "./codeyy-made-with.module.css";

/** Deployment-only adapter v1. Preview has no deployment token. */
export default function CodeyyMadeWithBadge() {
  const token = process.env.CODEYY_MADE_WITH_BADGE_TOKEN;
  if (process.env.NODE_ENV !== "production" || !token || !/^[a-f0-9-]{36}$/.test(token)) return null;
  return (
    <footer className={styles.footer} data-codeyy-made-with={token}>
      <a className={styles.link} href="https://codeyy.ai/?utm_source=made_with_codeyy&utm_medium=badge" target="_blank" rel="noopener noreferrer">
        {/* Local brand asset works without third-party image requests. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.icon} src="/_codeyy-badge-icon.png" width={22} height={22} alt="" />
        <span className={styles.ar} lang="ar" dir="rtl">صُنع بكودي</span>
        <span className={styles.en} lang="en" dir="ltr">Made with Codeyy</span>
      </a>
    </footer>
  );
}
