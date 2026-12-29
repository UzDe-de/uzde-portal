"use client";

import styles from "./SavolDetail.module.css";
import { useEffect } from "react";
import { CornerDownLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useDiscussionComposer } from "./DiscussionComposer";
import { openDiscussionAncestors } from "./DiscussionMessage";

type Props = Readonly<{
  locale: "uz" | "de";
  slug: string;
  answerId: string;
  parentId?: string;
  targetName: string;
  preview: string;
  authenticated: boolean;
  onCreated?: () => void;
}>;

// A reply action selects one record; the discussion has exactly one composer.
export default function AnswerReplyForm({
  locale, slug, answerId, parentId, targetName, preview, authenticated, onCreated,
}: Props) {
  const { target, select, busy } = useDiscussionComposer();
  const targetId = `reply-to-${answerId}-${parentId ?? "root"}`;
  const label = locale === "de" ? "Antworten" : "Javob";
  const returnTo = `/community/${slug}#${targetId}`;
  const selected = target?.answerId === answerId && target.parentId === parentId;

  // Preserve the existing sign-in return links without changing the route or hash
  // on ordinary reply selection.
  useEffect(() => {
    if (!authenticated || window.location.hash !== `#${targetId}`) return;
    const frame = requestAnimationFrame(() => {
      const button = document.getElementById(targetId);
      if (button) openDiscussionAncestors(button);
      select({ answerId, parentId, name: targetName, preview, onCreated }, false);
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    });
    return () => cancelAnimationFrame(frame);
  }, [authenticated, targetId, answerId, parentId, targetName, preview, onCreated, select]);

  if (!authenticated) {
    return <Link id={targetId} href={`/id/login?returnTo=${encodeURIComponent(returnTo)}`}
      className={styles.replyToggle} aria-label={`${label}: ${targetName}`}>
      <CornerDownLeft size={14} aria-hidden="true" />{label}
    </Link>;
  }

  return <button id={targetId} type="button" disabled={busy} aria-pressed={selected}
    aria-controls="answer-form-heading" aria-label={`${label}: ${targetName}`}
    onClick={() => select({ answerId, parentId, name: targetName, preview, onCreated })}
    className={styles.replyToggle}>
    <CornerDownLeft size={14} aria-hidden="true" />{label}
  </button>;
}
