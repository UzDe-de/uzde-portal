import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import styles from "./AccountEditorial.module.css";

type Props = Readonly<{
  locale: "uz" | "de";
  title: string;
  description?: string;
  eyebrow?: string;
  action?: ReactNode;
}>;

export default function AccountSectionHeader({ locale, title, description, eyebrow, action }: Props) {
  return (
    <header className={styles.subpageHeader}>
      <Link href="/account" className={styles.breadcrumbLink}>
        <ArrowLeft size={16} aria-hidden="true" />
        {locale === "de" ? "Mein Konto" : "Mening akkauntim"}
      </Link>
      <div className={styles.heading}>
        <div className={styles.subpageHeadingText}>
          {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
          <h1 className={styles.title}>{title}</h1>
          {description && <p className={styles.subpageDescription}>{description}</p>}
        </div>
        {action && <div className={styles.headerAction}>{action}</div>}
      </div>
    </header>
  );
}
