"use client";

import { useLocale } from "next-intl";
import { freshnessSectionForHref } from "@/lib/navigation/freshness";
import { useNavigationFreshness } from "./NavigationFreshnessProvider";
import styles from "./NavigationFreshnessBadge.module.css";

export default function NavigationFreshnessBadge({
  href,
  compact = false,
}: {
  href: string;
  compact?: boolean;
}) {
  const sections = useNavigationFreshness();
  const isGerman = useLocale() === "de";
  const section = freshnessSectionForHref(href);
  if (!section || !sections.has(section)) return null;

  return (
    <>
      <span className={`${styles.badge}${compact ? ` ${styles.compact}` : ""}`} aria-hidden="true">
        <span className={styles.label}>New</span>
      </span>
      <span className="sr-only"> — {isGerman ? "Neue Inhalte" : "Yangi kontent"}</span>
    </>
  );
}
