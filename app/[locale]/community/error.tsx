"use client";

import { useLocale } from "next-intl";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Link } from "@/i18n/navigation";
import styles from "@/components/savol/SavolWorkspace.module.css";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const de = useLocale() === "de";
  return (
    <main data-savol-workspace className={styles.empty}>
      <AlertCircle size={32} strokeWidth={1.5} aria-hidden="true"/>
      <h1 className="text-xl font-semibold">{de ? "Die Community konnte nicht geladen werden" : "Community yuklanmadi"}</h1>
      <p role="alert">{de ? "Bitte versuchen Sie es erneut." : "Iltimos, qayta urinib ko‘ring."}</p>
      <div className={styles.emptyActions}>
        <button type="button" className={styles.primary} onClick={reset}><RefreshCw size={17} aria-hidden="true"/>{de ? "Erneut versuchen" : "Qayta urinish"}</button>
        <Link href="/community" className={styles.secondary}>{de ? "Alle Fragen" : "Barcha savollar"}</Link>
      </div>
    </main>
  );
}
