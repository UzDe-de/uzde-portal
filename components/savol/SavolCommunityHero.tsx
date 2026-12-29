import Image from "next/image";
import { Plus } from "lucide-react";
import styles from "./SavolWorkspace.module.css";

/** One editorial photograph; no carousel or workspace-specific navigation. */
export default function SavolCommunityHero({ de, eager }: { de: boolean; eager: boolean }) {
  return (
    <section className={styles.pageHeading} aria-labelledby="community-title">
      <div className={styles.heroMedia} aria-hidden="true">
        <Image src="/images/community/community-charlesdeluvio.webp" alt="" fill priority={eager} sizes="(min-width: 1024px) 56vw, (min-width: 640px) 62vw, 100vw" className={styles.heroImage}/>
      </div>
      <div className={styles.heroContent}>
        <h1 id="community-title">UzDe. Community</h1>
        <p className={styles.heroSubtitle}>{de ? "Fragen stellen, Erfahrungen teilen und sich über das Leben in Deutschland austauschen." : "Germaniyadagi hayot haqida savol bering, fikr va tajribangizni ulaşing."}</p>
        <a href={de ? "/de/community/new" : "/uz/community/new"} className={styles.heroAction} data-savol-hero-action><Plus size={19} aria-hidden="true"/>{de ? "Frage stellen" : "Savol berish"}</a>
      </div>
    </section>
  );
}
