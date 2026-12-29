"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ArrowUpRight, CheckCircle2, LoaderCircle, MapPin, MessageSquareText, Package, Send, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { conversationPath, sendConversationText, startListingConversation, type ContactListingPreview, type ConversationIntent } from "@/lib/messaging/conversation-intent";
import styles from "./ContactListingDialog.module.css";

type Props = {
  intent: ConversationIntent;
  preview: ContactListingPreview;
  de: boolean;
  initialDraft: string;
  onClose: () => void;
  onLoginRequired: (draft: string) => boolean;
};

const MAX_MESSAGE_LENGTH = 2000;

export default function ContactListingDialog({ intent, preview, de, initialDraft, onClose, onLoginRequired }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const doneRef = useRef<HTMLButtonElement>(null);
  const mounted = useRef(false);
  const sending = useRef(false);
  const titleId = useId();
  const fieldId = useId();
  const countId = useId();
  const [draft, setDraft] = useState(initialDraft);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error" | "session">("idle");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const busy = status === "sending";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    mounted.current = true;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    textareaRef.current?.focus({ preventScroll: true });
    return () => {
      mounted.current = false;
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (status === "sent") doneRef.current?.focus({ preventScroll: true });
  }, [status]);

  function dismiss() {
    if (!sending.current) onClose();
  }

  function requireLogin() {
    if (!onLoginRequired(draft)) setStatus("session");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = draft.trim();
    if (sending.current || status === "sent" || !message || message.length > MAX_MESSAGE_LENGTH) return;
    sending.current = true;
    setStatus("sending");
    try {
      // Only create/reuse a conversation after an explicit Send click.
      const result = await startListingConversation(intent);
      if (!mounted.current) return;
      if (result.status === "unauthorized") {
        requireLogin();
        return;
      }
      setConversationId(result.id);
      const outcome = await sendConversationText(result.id, message);
      if (!mounted.current) return;
      if (outcome === "unauthorized") {
        requireLogin();
        return;
      }
      setDraft("");
      setStatus("sent");
    } catch {
      if (mounted.current) setStatus("error");
    } finally {
      sending.current = false;
    }
  }

  const FallbackIcon = intent.kind === "market" ? Package : MapPin;
  // Keep the dialog outside listing-specific CSS selectors.
  return createPortal(
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={event => { event.preventDefault(); dismiss(); }}
    >
      <div className={styles.panel}>
        <header className={styles.header}>
          <div className={styles.heading}>
            <span className={styles.headingIcon}><MessageSquareText size={23} strokeWidth={1.7} aria-hidden="true" /></span>
            <h2 id={titleId}>{de ? "Nachricht schreiben" : "Xabar yozish"}</h2>
          </div>
          <button type="button" className={styles.close} disabled={busy} onClick={dismiss} aria-label={de ? "Schließen" : "Yopish"}><X size={23} aria-hidden="true" /></button>
        </header>

        <div className={styles.listing}>
          <div className={styles.thumbnail}>
            {preview.imageUrl && !imageFailed
              ? <Image src={preview.imageUrl} alt="" width={76} height={76} unoptimized onError={() => setImageFailed(true)} />
              : <FallbackIcon size={28} strokeWidth={1.5} aria-hidden="true" />}
          </div>
          <div className={styles.listingCopy}>
            {preview.authorName && <span className={styles.author}>{preview.authorName}</span>}
            <strong>{preview.title}</strong>
            {preview.price && <span className={styles.price}>{preview.price}</span>}
          </div>
        </div>

        {status === "sent" ? (
          <section className={styles.success} role="status">
            <CheckCircle2 size={38} strokeWidth={1.7} aria-hidden="true" />
            <h3>{de ? "Nachricht gesendet" : "Xabar yuborildi"}</h3>
            <p>{de ? "Du kannst die Anzeige weiter ansehen." : "E’lonni ko‘rishda davom etishingiz mumkin."}</p>
            <div className={styles.actions}>
              {conversationId && <Link href={conversationPath(conversationId)} className={styles.secondary}>{de ? "Unterhaltung öffnen" : "Suhbatni ochish"}<ArrowUpRight size={17} aria-hidden="true" /></Link>}
              <button ref={doneRef} type="button" className={styles.primary} onClick={dismiss}>{de ? "Schließen" : "Yopish"}</button>
            </div>
          </section>
        ) : (
          <form onSubmit={submit} className={styles.form}>
            <label htmlFor={fieldId} className={styles.label}>{de ? "Deine Nachricht" : "Xabaringiz"}</label>
            <textarea
              ref={textareaRef}
              id={fieldId}
              rows={5}
              maxLength={MAX_MESSAGE_LENGTH}
              required
              value={draft}
              disabled={busy}
              aria-describedby={countId}
              onChange={event => { setDraft(event.target.value); if (status !== "idle") setStatus("idle"); }}
              placeholder={de ? "Hallo, ich habe eine Frage zu dieser Anzeige" : "Assalomu alaykum, ushbu e’lon bo‘yicha savolim bor"}
              className={styles.textarea}
            />
            <div className={styles.meta}><span id={countId}>{draft.length} / {MAX_MESSAGE_LENGTH}</span></div>
            {status === "error" && (
              <div role="alert" className={styles.alert}>
                {de ? "Das Senden wurde nicht bestätigt. Bitte prüfe die Unterhaltung oder versuche es erneut." : "Xabar yuborilgani tasdiqlanmadi. Suhbatni tekshiring yoki qayta urinib ko‘ring."}
                {conversationId && <Link href={conversationPath(conversationId)}>{de ? "Unterhaltung prüfen" : "Suhbatni tekshirish"}</Link>}
              </div>
            )}
            {status === "session" && <p role="alert" className={styles.alert}>{de ? "Bitte melde dich erneut an. Kopiere vorher deine Nachricht, damit sie nicht verloren geht." : "Qayta kirish talab qilinadi. Xabar yo‘qolmasligi uchun avval matnni nusxalang."}</p>}
            <div className={styles.actions}>
              <button type="button" className={styles.secondary} disabled={busy} onClick={dismiss}>{de ? "Abbrechen" : "Bekor qilish"}</button>
              <button type="submit" className={styles.primary} disabled={busy || !draft.trim()}>
                {busy ? <LoaderCircle size={18} className={styles.spinner} aria-hidden="true" /> : <Send size={18} aria-hidden="true" />}
                {busy ? (de ? "Wird gesendet" : "Yuborilmoqda") : (de ? "Nachricht senden" : "Xabar yuborish")}
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>,
    document.body,
  );
}
