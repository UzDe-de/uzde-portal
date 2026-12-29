import { getLocale } from "next-intl/server";
import styles from "@/components/savol/SavolWorkspace.module.css";

export default async function Loading() {
  const de = (await getLocale()) === "de";
  return (
    <main data-savol-workspace data-savol-feed className={styles.feedLayout} aria-busy="true">
      <div className={styles.statistics} aria-hidden="true">
        {[0, 1, 2].map(item => <div key={item} className={styles.stat}><span className={styles.skeletonNumber}/><span className={styles.skeletonLabel}/></div>)}
      </div>
      <aside className={styles.sidebar} aria-hidden="true"><div className={styles.skeleton}><i/><i/><i/><i/></div></aside>
      <section className={styles.feed} role="status">
        <span className={styles.srOnly}>{de ? "Fragen werden geladen" : "Savollar yuklanmoqda"}</span>
        <div className={styles.loadingHeading} aria-hidden="true"/>
        <div className={styles.loadingControls} aria-hidden="true"/>
        <div className={styles.list} aria-hidden="true">
          {[0, 1, 2].map(item => <div key={item} className={styles.loadingRow}><div className={styles.skeleton}><i/><i/><i/></div></div>)}
        </div>
      </section>
    </main>
  );
}
