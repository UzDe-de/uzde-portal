/* eslint-disable @next/next/no-img-element -- Local preview uses temporary blob URLs. */
"use client";

import styles from "./SavolDetail.module.css";
import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Paperclip, Send, X, CornerDownLeft } from "lucide-react";
import { createAnswerAction, createReplyAction } from "@/app/community/[slug]/actions";
import { useDiscussionComposer } from "./DiscussionComposer";
import { openDiscussionAncestors } from "./DiscussionMessage";

type ComposerState = { error: string | null; mode: string; message?: string; postedId?: string };
const initialState: ComposerState = { error: null, mode: "answer" };
const types = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const maxSize = 5 * 1024 * 1024;
type Queued = { file: File; url?: string };

export default function CreateAnswerForm({ locale, slug }: { locale: "uz" | "de"; slug: string }) {
  const { target, draft, busy, select, writeDraft, setBusy, complete, textareaRef } = useDiscussionComposer();
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [queued, setQueued] = useState<Queued[]>([]);
  const queuedRef = useRef<Queued[]>([]);
  const [fileError, setFileError] = useState("");
  const de = locale === "de";
  const mode = target ? `${target.answerId}:${target.parentId ?? "root"}` : "answer";

  useEffect(() => () => {
    queuedRef.current.forEach(item => { if (item.url) URL.revokeObjectURL(item.url); });
    queuedRef.current = [];
  }, []);

  function addFiles(files: FileList | null) {
    if (!files) return;
    setFileError("");
    const selected = Array.from(files);
    if (queuedRef.current.length + selected.length > 3 || selected.some(f => !types.includes(f.type) || f.size < 1 || f.size > maxSize)) {
      setFileError(de ? "Maximal 3 Dateien à 5 MB (JPG, PNG, WebP, PDF)." : "Ko‘pi bilan 3 ta fayl, har biri 5 MB (JPG, PNG, WebP, PDF).");
      return;
    }
    const next = [...queuedRef.current, ...selected.map(file => ({ file, url: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined }))];
    queuedRef.current = next;
    setQueued(next);
  }

  function remove(index: number) {
    const next = queuedRef.current.filter((item, i) => { if (i === index && item.url) URL.revokeObjectURL(item.url); return i !== index; });
    queuedRef.current = next;
    setQueued(next);
  }

  async function uploadAttachments(answerId: string): Promise<string> {
    const files = queuedRef.current;
    const failed: string[] = [];
    for (const { file } of files) {
      let id: string | undefined;
      try {
        const res = await fetch(`/api/savol/answers/${answerId}/attachments`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fileName: file.name, contentType: file.type, byteSize: file.size }) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Reservation failed");
        id = data.attachmentId;
        const sent = await fetch(`/api/savol/answer-attachments/${id}/upload`, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
        if (!sent.ok) throw new Error("Upload failed");
        const confirmed = await fetch(`/api/savol/answer-attachments/${id}/confirm`, { method: "POST" });
        if (!confirmed.ok || (await confirmed.json()).ok !== true) throw new Error("Confirmation failed");
      } catch {
        if (id) await fetch(`/api/savol/answer-attachments/${id}`, { method: "DELETE" }).catch(() => {});
        failed.push(file.name);
      }
    }
    files.forEach(f => { if (f.url) URL.revokeObjectURL(f.url); });
    queuedRef.current = [];
    setQueued([]);
    setFileError("");
    if (files.length) router.refresh();
    if (failed.length) return `${de ? "Antwort veröffentlicht, aber Datei-Upload fehlgeschlagen" : "Javob e’lon qilindi, ammo fayl yuklanmadi"}: ${failed.join(", ")}`;
    return files.length
      ? (de ? "Antwort und Dateien veröffentlicht." : "Javob va fayllar e’lon qilindi.")
      : (de ? "Antwort veröffentlicht." : "Javob e’lon qilindi.");
  }

  const [state, formAction, pending] = useActionState(async (
    _previous: ComposerState, data: FormData,
  ): Promise<ComposerState> => {
    setBusy(true);
    try {
      if (target) {
        const result = await createReplyAction({ error: null, success: false }, data);
        if (!result.success || !result.replyId) return { error: result.error, mode };
        complete();
        return { error: null, mode: "answer", message: de ? "Kommentar veröffentlicht." : "Izoh yuborildi.", postedId: `comment-${result.replyId}` };
      }
      const result = await createAnswerAction({ error: null }, data);
      if (!result.answerId) return { error: result.error, mode };
      const message = await uploadAttachments(result.answerId);
      complete();
      return { error: null, mode: "answer", message, postedId: `answer-${result.answerId}` };
    } finally { setBusy(false); }
  }, initialState);

  // The chosen branch may have been collapsed separately. Open only the
  // ancestors of the new comment, preserving every other thread.
  useEffect(() => {
    if (!state.postedId) return;
    function reveal() {
      const row = document.getElementById(state.postedId!);
      if (!row) return false;
      openDiscussionAncestors(row);
      if (!row.getClientRects().length) return false;
      row.scrollIntoView({ block: "nearest", behavior: "instant" });
      return true;
    }
    if (reveal()) return;
    const timer = window.setTimeout(reveal, 400);
    return () => clearTimeout(timer);
  }, [state.postedId]);

  const submitting = busy || pending;
  const minLength = target ? 2 : 10;
  return <form action={formAction} className={styles.composerForm} data-reply-mode={!!target}>
    <input type="hidden" name="locale" value={locale}/><input type="hidden" name="slug" value={slug}/>
    {target && <>
      <input type="hidden" name="answerId" value={target.answerId}/>
      {target.parentId && <input type="hidden" name="parentId" value={target.parentId}/>}
      <div className={styles.composerTarget}>
        <CornerDownLeft size={16} aria-hidden="true"/>
        <div><strong>{de ? "Antwort an" : "Javob:"} {target.name}</strong><span>{target.preview}</span></div>
        <button type="button" disabled={submitting} onClick={() => select(null)} aria-label={de ? "Antwortauswahl aufheben" : "Tanlangan izohni bekor qilish"} className={styles.targetCancel}><X size={17} aria-hidden="true"/></button>
      </div>
    </>}
    {state.mode === mode && state.error && <p role="alert" className={styles.composerError}>{state.error}</p>}
    {!target && state.message && !draft && <p role="status" className={styles.composerStatus}>{state.message}</p>}
    {!target && fileError && <p role="alert" className={styles.composerError}>{fileError}</p>}
    {!target && queued.length > 0 && <>
      <ul className={styles.queuedFiles}>{queued.map((item, index) => <li key={`${item.file.name}-${index}`} className="flex max-w-full items-center gap-2 rounded-xl border border-slate-200 p-2 text-xs dark:border-slate-700">{item.url ? <img src={item.url} alt="" className="size-12 rounded-lg object-cover"/> : <Paperclip size={20}/>}<span className="max-w-32 truncate" title={item.file.name}>{item.file.name}</span><button type="button" disabled={submitting} onClick={() => remove(index)} aria-label={de ? "Entfernen" : "O‘chirish"}><X size={16}/></button></li>)}</ul>
      <p className={styles.fileHint}>JPG, PNG, WebP, PDF · {de ? "max. 3 Dateien, je 5 MB" : "3 ta faylgacha, har biri 5 MB"}</p>
    </>}
    <div className={styles.composerRow}>
      <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" multiple hidden onChange={e => {addFiles(e.target.files);e.target.value="";}}/>
      {!target && <>
        <span className="sr-only" id="savol-answer-file-limit">{de ? "Bis zu 3 Bilder oder PDF-Dateien, je 5 MB" : "3 tagacha rasm yoki PDF fayl, har biri 5 MB"}</span>
        <button type="button" disabled={submitting || queued.length >= 3} onClick={() => fileInput.current?.click()} aria-label={de ? "Anhang hinzufügen" : "Rasm yoki fayl biriktirish"} aria-describedby="savol-answer-file-limit" className={styles.iconButton}><Paperclip size={20} aria-hidden="true" /></button>
      </>}
      <label htmlFor="savol-answer" className="sr-only">{target ? (de ? "Kommentar schreiben" : "Izoh yozish") : (de ? "Ihre Antwort" : "Javobingiz")}</label>
      <textarea ref={textareaRef} id="savol-answer" name="body" value={draft} onChange={e => writeDraft(e.target.value)} rows={1}
        minLength={minLength} maxLength={target ? 3000 : 10000} required disabled={submitting}
        placeholder={target ? (de ? "Antwort schreiben…" : "Izohga javob yozing…") : (de ? "Antwort zur Frage schreiben…" : "Savolga javob yozing…")} className={styles.composerInput}/>
      <button type="submit" disabled={submitting || draft.trim().length < minLength} className={styles.composerSend}
        aria-label={de ? "Antwort senden" : "Javobni yuborish"} title={de ? "Antwort senden" : "Javobni yuborish"}>
        <Send size={17} aria-hidden="true" />
        <span>{submitting ? (de ? "Wird gesendet" : "Yuborilmoqda") : (de ? "Senden" : "Yuborish")}</span>
      </button>
    </div>
  </form>;
}
