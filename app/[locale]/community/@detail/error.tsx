"use client";

import { useLocale } from "next-intl";
import { AlertCircle, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import styles from "@/components/savol/SavolWorkspace.module.css";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const de = useLocale() === "de";
  return (
    <aside data-savol-workspace data-savol-panel className={styles.panel} aria-label={de ? "Diskussionsdetails" : "Muhokama tafsilotlari"}>
      <header className={styles.discussionHeader}><strong>{de ? "Diskussionsdetails" : "Muhokama tafsilotlari"}</strong><Link href="/community" scroll={false} aria-label={de ? "Schließen" : "Yopish"} className={styles.iconButton}><X size={20} aria-hidden="true"/></Link></header>
      <div className={styles.empty}><AlertCircle size={30} aria-hidden="true"/><p role="alert">{de ? "Die Frage konnte nicht geladen werden." : "Savol yuklanmadi."}</p><button type="button" className={styles.primary} onClick={reset}>{de ? "Erneut versuchen" : "Qayta urinish"}</button></div>
    </aside>
  );
}
