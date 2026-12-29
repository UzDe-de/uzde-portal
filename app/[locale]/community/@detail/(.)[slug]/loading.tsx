import { getLocale } from "next-intl/server";
import styles from "@/components/savol/SavolWorkspace.module.css";

export default async function Loading() {
  const de = (await getLocale()) === "de";
  return <aside data-savol-workspace data-savol-panel className={styles.panel} aria-busy="true"><div className={styles.skeleton} role="status"><span className={styles.srOnly}>{de ? "Frage wird geladen" : "Savol yuklanmoqda"}</span><i/><i/><i/><i/><i/></div></aside>;
}
