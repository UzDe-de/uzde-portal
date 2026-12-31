"use client";

import { ArrowRight, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import Header from "@/components/Header";
import { Link } from "@/i18n/navigation";
import PageStateScreen from "./PageStateScreen";
import styles from "./PageState.module.css";

type RouteErrorPageProps = Readonly<{ reset: () => void }>;

export default function RouteErrorPage({ reset }: RouteErrorPageProps) {
  const t = useTranslations("ErrorPage");

  return (
    <PageStateScreen kind="error" title={t("title")} description={t("description")} header={<Header />} portalHeader>
      <button type="button" className={styles.primary} onClick={reset}>{t("retry")}<RefreshCw size={17} aria-hidden="true" /></button>
      <Link href="/" className={styles.secondary}>{t("home")}<ArrowRight size={17} aria-hidden="true" /></Link>
    </PageStateScreen>
  );
}
