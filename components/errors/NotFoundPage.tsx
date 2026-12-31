"use client";

import { ArrowRight, BookOpen } from "lucide-react";
import { useTranslations } from "next-intl";
import Header from "@/components/Header";
import { Link } from "@/i18n/navigation";
import PageStateScreen from "./PageStateScreen";
import styles from "./PageState.module.css";

export default function NotFoundPage() {
  const t = useTranslations("NotFoundPage");

  return (
    <PageStateScreen kind="not-found" title={t("title")} description={t("description")} header={<Header />} portalHeader>
      <Link href="/" className={styles.primary}>{t("home")}<ArrowRight size={17} aria-hidden="true" /></Link>
      <Link href="/guide" className={styles.secondary}>{t("guide")}<BookOpen size={17} aria-hidden="true" /></Link>
    </PageStateScreen>
  );
}
