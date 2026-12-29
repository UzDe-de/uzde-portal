"use client";

import { useEffect, useRef } from "react";
import styles from "./SavolDetail.module.css";

type Props = Readonly<{
  locale: "uz" | "de";
  label: string;
  value: string;
  minLength: number;
  maxLength: number;
  pending: boolean;
  onChange: (value: string) => void;
  onCancel: () => void;
  onSave: () => void;
}>;

export default function DiscussionEditor({ locale, label, value, minLength, maxLength, pending, onChange, onCancel, onSave }: Props) {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const de = locale === "de";
  const length = value.trim().length;
  useEffect(() => {
    const input = inputRef.current;
    input?.focus({ preventScroll: true });
    input?.setSelectionRange(input.value.length, input.value.length);
    input?.scrollIntoView({ block: "nearest" });
  }, []);

  return (
    <div className={styles.editForm}>
      <textarea ref={inputRef} aria-label={label} value={value}
        onChange={(event) => onChange(event.target.value)} minLength={minLength} maxLength={maxLength}
        rows={2} disabled={pending} className={styles.editInput} />
      <div className={styles.editActions}>
        <button type="button" onClick={onCancel} disabled={pending} className={styles.editCancel}>{de ? "Abbrechen" : "Bekor qiliş"}</button>
        <button type="button" onClick={onSave} disabled={pending || length < minLength || length > maxLength}
          className={styles.editSave}>{pending ? (de ? "Wird gespeichert…" : "Saqlanmoqda…") : (de ? "Speichern" : "Saqlaş")}</button>
      </div>
    </div>
  );
}
