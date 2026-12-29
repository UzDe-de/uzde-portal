import type { ReactNode } from "react";
import PublicUserAvatar from "@/components/account/PublicUserAvatar";
import styles from "./SavolDetail.module.css";

export type DiscussionMessageIdentity = Readonly<{
  authorName: string;
  authorAvatarUrl?: string | null;
  createdAt: string;
  formattedDate: string;
  continuation: boolean;
}>;

type MessageProps = DiscussionMessageIdentity & Readonly<{
  body: string;
  removed?: boolean;
  editor?: ReactNode;
  target?: ReactNode;
  ownerMenu?: ReactNode;
  attachments?: ReactNode;
  actions?: ReactNode;
  error?: ReactNode;
}>;

/** The shared presentation for a top-level answer and every reply. */
export default function DiscussionMessage({
  authorName, authorAvatarUrl, createdAt, formattedDate, continuation,
  body, removed, editor, target, ownerMenu, attachments, actions, error,
}: MessageProps) {
  const author = <span className={continuation ? "sr-only" : styles.messageAuthor}>{authorName}</span>;
  return (
    <div className={styles.messageRow}>
      <div className={styles.messageAvatar}>
        {!continuation && <PublicUserAvatar name={authorName} avatarUrl={authorAvatarUrl} />}
      </div>
      <div className={styles.messageMain}>
        <div className={styles.messageContent} data-owner={!!ownerMenu}>
          <div className={styles.messageCopy}>
            {editor ? <>
              <div className={styles.messageText}>{author}{!continuation && " "}{target}</div>
              {editor}
            </> : (
              <p className={styles.messageText}>
                {author}{!continuation && " "}{target}{target && " "}
                <span className={removed ? styles.messageRemoved : undefined}>{body}</span>
              </p>
            )}
          </div>
          {ownerMenu && <div className={styles.messageOwnerMenu}>{ownerMenu}</div>}
        </div>
        {error}
        {attachments}
        <div className={styles.messageActions}>
          <time dateTime={createdAt}>{formattedDate}</time>
          {actions}
        </div>
      </div>
    </div>
  );
}

/** Native details keeps descendants mounted for reply IDs, anchors and keyboard navigation. */
export function DiscussionReplies({ locale, count, root = false, children }: Readonly<{
  locale: "uz" | "de"; count: number; root?: boolean; children: ReactNode;
}>) {
  const de = locale === "de";
  return (
    <details className={styles.messageThread} data-root={root}>
      <summary className={styles.threadLabel}>
        <span className={styles.threadClosedLabel}>{de ? "Antworten anzeigen" : "Javoblarni köriş"} ({count})</span>
        <span className={styles.threadOpenLabel}>{de ? "Antworten ausblenden" : "Javoblarni yopiş"} ({count})</span>
      </summary>
      {children}
    </details>
  );
}

/** Reveal only the branches that contain a known reply, not the entire discussion. */
export function openDiscussionAncestors(element: HTMLElement): boolean {
  let opened = false;
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    if (parent instanceof HTMLDetailsElement && !parent.open) {
      parent.open = true;
      opened = true;
    }
    if (parent.hasAttribute("data-savol-workspace")) break;
  }
  return opened;
}
