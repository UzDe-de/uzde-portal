"use client";

import styles from "./SavolDetail.module.css";
import { useFormStatus } from "react-dom";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { voteOnAnswerAction } from "@/app/community/[slug]/vote-actions";

type Props = Readonly<{ locale: "uz" | "de"; slug: string; answerId: string; upCount: number; downCount: number }>;

function Vote({ direction, count, locale }: { direction: "up" | "down"; count: number; locale: "uz" | "de" }) {
  const { pending } = useFormStatus();
  const positive = direction === "up";
  const label = positive ? (locale === "de" ? "Hilfreich" : "Foydali") : (locale === "de" ? "Nicht hilfreich" : "Foydali emas");
  const Icon = positive ? ThumbsUp : ThumbsDown;
  return <button type="submit" name="direction" value={direction} disabled={pending}
    aria-label={`${label}: ${count}`}
    title={label}
    className={styles.voteButton}>
    <Icon size={14} aria-hidden="true" />
    <span className="tabular-nums">{count}</span>
  </button>;
}

export default function AnswerVoteButtons({ locale, slug, answerId, upCount, downCount }: Props) {
  return <form action={voteOnAnswerAction} className={styles.voteGroup}>
    <input type="hidden" name="locale" value={locale} />
    <input type="hidden" name="slug" value={slug} />
    <input type="hidden" name="answerId" value={answerId} />
    <Vote direction="up" count={upCount} locale={locale} />
    <Vote direction="down" count={downCount} locale={locale} />
  </form>;
}
