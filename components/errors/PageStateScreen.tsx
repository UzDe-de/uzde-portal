import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import Link from "next/link";
import styles from "./PageState.module.css";

type PageStateScreenProps = Readonly<{
  kind: "not-found" | "error";
  title: string;
  description: string;
  header: ReactNode;
  portalHeader?: boolean;
  children: ReactNode;
}>;

/** Standalone fallback branding, with no account, database or image dependency. */
export function StateWordmark() {
  return <span className={styles.wordmark}>UzDe<span>.</span></span>;
}

export function StateMasthead({ locale }: { locale: "uz" | "de" }) {
  return (
    <header className={styles.masthead}>
      <Link href={`/${locale}`} className={styles.brandLink} aria-label="UzDe">
        <StateWordmark />
      </Link>
      <nav className={styles.languages} aria-label={locale === "de" ? "Sprache" : "Til"}>
        <Link href="/uz" lang="uz" hrefLang="uz" aria-label="Özbekça">UZ</Link>
        <span aria-hidden="true">/</span>
        <Link href="/de" lang="de" hrefLang="de" aria-label="Deutsch">DE</Link>
      </nav>
    </header>
  );
}

export default function PageStateScreen({
  kind,
  title,
  description,
  header,
  portalHeader = false,
  children,
}: PageStateScreenProps) {
  return (
    <div className={styles.screen} data-page-state={kind} data-portal-header={portalHeader || undefined}>
      {header}
      <main className={styles.content}>
        <div className={styles.grid}>
          <div className={styles.visual} aria-hidden="true">
            {kind === "not-found"
              ? <span className={styles.code}>404<span>.</span></span>
              : <CircleAlert className={styles.errorMark} strokeWidth={0.9} />}
          </div>
          <div className={styles.copy}>
            <h1 className={styles.title}>
              {kind === "not-found" && <span className={styles.srOnly}>404 — </span>}
              {title}
            </h1>
            <p className={styles.description}>{description}</p>
            <div className={styles.actions}>{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
