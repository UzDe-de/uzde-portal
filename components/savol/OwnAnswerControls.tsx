"use client";

import DiscussionEditor from "./DiscussionEditor";
import { useState, useTransition, type ReactNode } from "react";
import DiscussionMessage, { type DiscussionMessageIdentity } from "./DiscussionMessage";
import { useRouter } from "next/navigation";
import OwnerActionDropdown from "@/components/savol/OwnerActionDropdown";
import { removeOwnAnswerAction, updateOwnAnswerAction } from "@/app/community/[slug]/actions";

type Props = DiscussionMessageIdentity & Readonly<{
  locale: "uz" | "de";
  slug: string;
  answerId: string;
  body: string;
  isOwner: boolean;
  actions: ReactNode;
  attachments: ReactNode;
}>;

export default function OwnAnswerControls({ locale, slug, answerId, body, isOwner, actions, attachments, ...identity }: Props) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(body);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const de = locale === "de";

  const save = () => {
    setError(null);
    startTransition(async () => {
      try {
        const result = await updateOwnAnswerAction({ locale, slug, answerId, body: draft });
        if (result.error) { setError(result.error); return; }
        setEditing(false);
        router.refresh();
      } catch {
        setError(de ? "Speichern fehlgeschlagen. Bitte erneut versuchen." : "Saqlashda xatolik yuz berdi. Qayta urinib ko‘ring.");
      }
    });
  };

  const remove = async () => {
    const result = await removeOwnAnswerAction({ locale, slug, answerId });
    if (!result.error) router.refresh();
    return result;
  };

  const editor = editing && isOwner ? (
    <DiscussionEditor locale={locale} label={de ? "Antwort bearbeiten" : "Javobni tahrirlaş"}
      value={draft} minLength={10} maxLength={10000} pending={pending} onChange={setDraft}
      onCancel={() => { setEditing(false); setDraft(body); setError(null); }} onSave={save} />
  ) : undefined;
  const ownerMenu = isOwner && !editing ? (
    <OwnerActionDropdown locale={locale} label={de ? "Antwort verwalten" : "Javobni boshqarish"} disabled={pending}
      onEdit={() => { setDraft(body); setEditing(true); setError(null); }} removeTitle={de ? "Antwort löschen?" : "Javobni öçirasizmi?"} onRemove={remove} />
  ) : undefined;

  return <DiscussionMessage {...identity} body={body} editor={editor} ownerMenu={ownerMenu}
    attachments={attachments} actions={actions}
    error={error && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>} />;
}
