import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import PageStateScreen, { StateMasthead } from "@/components/errors/PageStateScreen";
import styles from "@/components/errors/PageState.module.css";

export default async function RootNotFound() {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const t = await getTranslations({ locale, namespace: "NotFoundPage" });

  return (
    <PageStateScreen kind="not-found" title={t("title")} description={t("description")} header={<StateMasthead locale={locale} />}>
      <Link href={`/${locale}`} className={styles.primary}>{t("home")}<ArrowRight size={17} aria-hidden="true" /></Link>
      <Link href={`/${locale}/guide`} className={styles.secondary}>{t("guide")}<BookOpen size={17} aria-hidden="true" /></Link>
    </PageStateScreen>
  );
}
