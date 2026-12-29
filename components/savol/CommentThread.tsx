"use client";

import styles from "./SavolDetail.module.css";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateOwnReplyAction, removeOwnReplyAction } from "@/app/community/[slug]/actions";
import { CornerDownRight } from "lucide-react";
import OwnerActionDropdown from "@/components/savol/OwnerActionDropdown";
import AnswerReplyForm from "@/components/savol/AnswerReplyForm";
import DiscussionEditor from "./DiscussionEditor";
import DiscussionMessage, { DiscussionReplies, openDiscussionAncestors } from "./DiscussionMessage";
import type { AnswerReply } from "@/lib/savol/answer-replies-repository";

type DisplayReply = AnswerReply & { authorName: string; authorInitials: string; authorAvatarUrl: string | null; formattedDate: string };
export type CommentNode = DisplayReply & { children: CommentNode[] };

export function buildCommentTree(replies: ReadonlyArray<DisplayReply>): CommentNode[] {
  const nodes = new Map<string, CommentNode>();
  for (const reply of replies) nodes.set(reply.id, { ...reply, children: [] });
  const roots: CommentNode[] = [];
  for (const reply of replies) {
    const node = nodes.get(reply.id)!;
    const parent = reply.parentId && nodes.get(reply.parentId);
    if (parent && parent.id !== node.id && !wouldCycle(node.id, parent, nodes)) parent.children.push(node);
    else roots.push(node);
  }
  return roots;
}

function wouldCycle(id: string, parent: CommentNode, nodes: Map<string, CommentNode>): boolean {
  const seen = new Set<string>([id]);
  let current: CommentNode | undefined = parent;
  while (current) {
    if (seen.has(current.id)) return true;
    seen.add(current.id);
    current = current.parentId ? nodes.get(current.parentId) : undefined;
  }
  return false;
}

type Props = {
  locale: "uz" | "de";
  slug: string;
  answerId: string;
  answerAuthorName: string;
  replies: DisplayReply[];
  currentUserId?: string;
};

function descendantCount(node: CommentNode): number {
  return node.children.reduce((total, child) => total + 1 + descendantCount(child), 0);
}

type ReplyTarget = Readonly<{ id: string; name: string }>;

function CommentItem({ node, props, depth, target, continuation }: {
  node: CommentNode; props: Props; depth: number; target: ReplyTarget; continuation: boolean;
}) {
  const count = descendantCount(node);
  const commentId = `comment-${node.id}`;
  const de = props.locale === "de";
  const isOwner = node.status === "published" && !!props.currentUserId && props.currentUserId === node.authorUserId;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(node.body);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const actionInput = { locale: props.locale, slug: props.slug, answerId: props.answerId, replyId: node.id };
  function save() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await updateOwnReplyAction({ ...actionInput, body: draft });
        if (result.error) setError(result.error);
        else { setEditing(false); router.refresh(); }
      } catch { setError(props.locale === "de" ? "Speichern fehlgeschlagen." : "Saqlashda xatolik yuz berdi."); }
    });
  }
  async function remove() {
    const result = await removeOwnReplyAction(actionInput);
    if (!result.error) router.refresh();
    return result;
  }
  const editor = editing && isOwner ? (
    <DiscussionEditor locale={props.locale} label={de ? "Kommentar bearbeiten" : "Izohni tahrirlaş"}
      value={draft} minLength={2} maxLength={3000} pending={pending} onChange={setDraft}
      onCancel={() => { setEditing(false); setDraft(node.body); setError(null); }} onSave={save} />
  ) : undefined;
  const ownerMenu = isOwner && !editing ? (
    <OwnerActionDropdown locale={props.locale} label={props.locale === "de" ? "Kommentar verwalten" : "Izohni boshqarish"} disabled={pending}
      onEdit={() => { setDraft(node.body); setEditing(true); setError(null); }} removeTitle={de ? "Kommentar löschen?" : "Izohni öçirasizmi?"} onRemove={remove} />
  ) : undefined;
  const removed = node.status === "removed";

  return (
    <li id={commentId} tabIndex={-1} className={styles.commentNode} data-continuation={continuation}>
      <DiscussionMessage authorName={node.authorName} authorAvatarUrl={node.authorAvatarUrl}
        createdAt={node.createdAt} formattedDate={node.formattedDate} continuation={continuation}
        body={removed ? (de ? "Kommentar gelöscht" : "Izoh o‘chirilgan") : node.body} removed={removed}
        editor={editor} ownerMenu={ownerMenu}
        target={depth > 0 && <a className={styles.replyTarget} href={`#${target.id}`}>
          <CornerDownRight size={13} aria-hidden="true" />{de ? "Antwort an" : "Javob:"} <strong>{target.name}</strong>
        </a>}
        error={error && <p role="alert" className="mt-1 text-xs text-red-600">{error}</p>}
        actions={node.status === "published" && (
          <AnswerReplyForm locale={props.locale} slug={props.slug} answerId={props.answerId}
            parentId={node.id} targetName={node.authorName} preview={node.body} authenticated={!!props.currentUserId} />
        )}
      />
      {count > 0 && (
        <DiscussionReplies locale={props.locale} count={count}>
          <CommentList props={props} nodes={node.children} depth={depth + 1}
            target={{ id: commentId, name: node.authorName }} />
        </DiscussionReplies>
      )}
    </li>
  );
}

function CommentList({ props, nodes, target, depth = 0 }: {
  props: Props; nodes: CommentNode[]; target: ReplyTarget; depth?: number;
}) {
  return (
    <ul className={styles.commentList}>
      {nodes.map((node, index) => {
        const previous = nodes[index - 1];
        // Group only published siblings by the same author; keep real branches intact.
        const continuation = !!previous && previous.authorUserId === node.authorUserId
          && previous.parentId === node.parentId && previous.status === "published"
          && node.status === "published" && previous.children.length === 0;
        return (
          <CommentItem key={node.id} node={node} props={props} target={target}
            depth={depth} continuation={continuation} />
        );
      })}
    </ul>
  );
}

export default function CommentThread(props: Props) {
  const answerAnchor = `answer-${props.answerId}`;
  useEffect(() => {
    function revealHash() {
      const hash = window.location.hash.slice(1);
      const target = hash ? document.getElementById(hash) : null;
      const answer = document.getElementById(answerAnchor);
      if (target && answer?.contains(target) && openDiscussionAncestors(target)) {
        target.scrollIntoView({ block: "nearest", behavior: "instant" });
      }
    }
    const frame = requestAnimationFrame(revealHash);
    window.addEventListener("hashchange", revealHash);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("hashchange", revealHash); };
  }, [answerAnchor]);

  return (
    <DiscussionReplies locale={props.locale} count={props.replies.length} root>
      <CommentList props={props} nodes={buildCommentTree(props.replies)}
        target={{ id: answerAnchor, name: props.answerAuthorName }} />
    </DiscussionReplies>
  );
}
