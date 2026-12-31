import { getLocale } from "next-intl/server";
import { StateWordmark } from "./PageStateScreen";
import styles from "./PageState.module.css";

export default async function PageLoading() {
  const de = (await getLocale()) === "de";
  return (
    <main className={`${styles.screen} ${styles.loading}`} data-page-state="loading">
      <div className={styles.loadingBody} role="status">
        <div aria-hidden="true"><StateWordmark /></div>
        <div className={styles.track} aria-hidden="true" />
        <p className={styles.loadingText}>{de ? "Seite wird geladen" : "Sahifa yuklanmoqda"}</p>
      </div>
    </main>
  );
}
