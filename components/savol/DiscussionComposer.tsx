"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { MessageCircle } from "lucide-react";
import workspace from "./SavolWorkspace.module.css";

export type ReplyTarget = Readonly<{
  answerId: string;
  parentId?: string;
  name: string;
  preview: string;
  onCreated?: () => void;
}>;

function targetKey(target: ReplyTarget | null) {
  return target ? `reply:${target.answerId}:${target.parentId ?? "root"}` : "answer";
}

type ComposerContext = {
  target: ReplyTarget | null;
  draft: string;
  busy: boolean;
  select: (next: ReplyTarget | null, focus?: boolean) => void;
  writeDraft: (value: string) => void;
  setBusy: (busy: boolean) => void;
  complete: () => void;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
};

const Context = createContext<ComposerContext | null>(null);

export function useDiscussionComposer() {
  const context = useContext(Context);
  if (!context) throw new Error("Missing discussion composer");
  return context;
}

export function DiscussionComposerProvider({ locale, slug, children }: {
  locale: "uz" | "de"; slug: string; children: ReactNode;
}) {
  const [target, setTarget] = useState<ReplyTarget | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusyState] = useState(false);
  const active = useRef<ReplyTarget | null>(null);
  const locked = useRef(false);
  const drafts = useRef(new Map<string, string>());
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const storageKey = useCallback((next: ReplyTarget | null) =>
    next ? `uzde:savol:${locale}:${slug}:${targetKey(next)}` : `uzde:savol:answer:${locale}:${slug}`, [locale, slug]);

  const readDraft = useCallback((next: ReplyTarget | null) => {
    const key = targetKey(next);
    if (drafts.current.has(key)) return drafts.current.get(key) ?? "";
    try { return window.sessionStorage.getItem(storageKey(next)) ?? ""; }
    catch { return ""; }
  }, [storageKey]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (!active.current && !drafts.current.has("answer")) setDraft(readDraft(null));
    });
    return () => cancelAnimationFrame(frame);
  }, [readDraft]);

  const writeDraft = useCallback((value: string) => {
    drafts.current.set(targetKey(active.current), value);
    setDraft(value);
    try { window.sessionStorage.setItem(storageKey(active.current), value); }
    catch { /* Drafts remain available in memory. */ }
  }, [storageKey]);

  const setBusy = useCallback((value: boolean) => {
    locked.current = value;
    setBusyState(value);
  }, []);

  const select = useCallback((next: ReplyTarget | null, focus = true) => {
    if (locked.current) return;
    if (targetKey(active.current) !== targetKey(next)) setDraft(readDraft(next));
    active.current = next;
    setTarget(next);
    if (focus) {
      // Keep the same input mounted, so opening the keyboard is a direct user gesture.
      const input = textareaRef.current;
      input?.focus({ preventScroll: true });
      const rect = input?.getBoundingClientRect();
      if (input?.closest("[data-savol-panel]") && window.matchMedia("(min-width: 1024px)").matches && rect && (rect.top < 80 || rect.bottom > window.innerHeight - 100)) {
        input?.scrollIntoView({ block: "center", behavior: "instant" });
      }
    }
  }, [readDraft]);

  const complete = useCallback(() => {
    const previous = active.current;
    drafts.current.delete(targetKey(previous));
    try { window.sessionStorage.removeItem(storageKey(previous)); }
    catch { /* Storage is optional. */ }
    active.current = null;
    setTarget(null);
    setDraft(previous ? readDraft(null) : "");
    previous?.onCreated?.();
  }, [readDraft, storageKey]);

  return <Context.Provider value={{ target, draft, busy, select, writeDraft, setBusy, complete, textareaRef }}>{children}</Context.Provider>;
}

// Always starts a general answer, including when a particular comment was selected.
export function GeneralAnswerButton({ locale }: { locale: "uz" | "de" }) {
  const { select, busy } = useDiscussionComposer();
  return <button type="button" className={workspace.primary} onClick={() => select(null)} disabled={busy}>
    <MessageCircle size={16} aria-hidden="true" />{locale === "de" ? "Antwort schreiben" : "Javob yozish"}
  </button>;
}
