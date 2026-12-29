import { MessageSquare } from "lucide-react";
import { getLocale } from "next-intl/server";
import styles from "./SavolWorkspace.module.css";

export default async function SavolPanelPlaceholder() {
  const de = (await getLocale()) === "de";
  return <aside data-savol-placeholder className={styles.panelPlaceholder}>
    <header className={styles.discussionHeader}><strong>{de ? "Frage" : "Savol"}</strong></header>
    <div><MessageSquare size={28} strokeWidth={1.6} aria-hidden="true"/><p>{de ? "Wählen Sie eine Frage aus, um die Diskussion zu lesen." : "Muhokamani o‘qish uchun savolni tanlang."}</p></div>
  </aside>;
}
