import type { Metadata } from "next";
import { getLocale } from "next-intl/server";

import { ArrowLeft } from "lucide-react";
import styles from "@/components/savol/SavolWorkspace.module.css";
import CreateQuestionForm from "@/components/savol/CreateQuestionForm";
import { Link } from "@/i18n/navigation";
import { requirePublicUser } from "@/lib/auth/user";
import { getActiveQuestionCategories } from "@/lib/savol/savol-repository";

export const dynamic = "force-dynamic";

type SupportedLocale = "uz" | "de";

const copy = {
  uz: {
    title: "Savol berish",
    heading: "Savol bering",
    description:
      "Savolingizni aniq yozing. Javob beruvchilarga vaziyatingizni tushunish uchun kerakli ma’lumotlarni kiriting.",
    back: "Barcha savollar",
  },
  de: {
    title: "Frage stellen",
    heading: "Frage stellen",
    description:
      "Formulieren Sie Ihre Frage möglichst konkret und geben Sie die Informationen an, die für hilfreiche Antworten nötig sind.",
    back: "Alle Fragen",
  },
} as const;

function resolveLocale(locale: string): SupportedLocale {
  return locale === "de" ? "de" : "uz";
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = resolveLocale(await getLocale());

  return {
    title: copy[locale].title,
    robots: {
      index: false,
      follow: true,
    },
  };
}

export default async function NewSavolPage() {
  const locale = resolveLocale(await getLocale());
  const t = copy[locale];

  await requirePublicUser(locale, "/community/new");

  const categories = await getActiveQuestionCategories();

  return (
    <main data-savol-workspace className={styles.askPage}>
      <div className={styles.askForm}>
        <Link href="/community" className={styles.detailBack}><ArrowLeft size={19} aria-hidden="true"/>{t.back}</Link>
        <h1>{t.heading}</h1>
        <p>{t.description}</p>
        <CreateQuestionForm locale={locale} categories={categories}/>
      </div>
    </main>
  );
}
