"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import EditQuestionForm, { type EditableQuestion, type EditableAttachment } from "./EditQuestionForm";
import OwnQuestionMenu from "./OwnQuestionMenu";
import type { QuestionCategory } from "@/types/savol";
import workspace from "./SavolWorkspace.module.css";

type Props = Readonly<{
  question: EditableQuestion;
  categories: ReadonlyArray<QuestionCategory>;
  attachments: EditableAttachment[];
  locale: "uz" | "de";
  panel: boolean;
  children: ReactNode;
  actions: ReactNode;
}>;

export default function OwnQuestionEditor({ question, categories, attachments, locale, panel, children, actions }: Props) {
  const [editing, setEditing] = useState(false);
  const restoreFocus = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const Heading = panel ? "h2" : "h1";

  useEffect(() => {
    const heading = root.current?.querySelector<HTMLElement>("#question-title");
    if (editing) {
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: "nearest" });
    } else if (restoreFocus.current) {
      heading?.focus({ preventScroll: true });
      restoreFocus.current = false;
    }
  }, [editing]);

  function finish(attachmentsChanged = false) {
    restoreFocus.current = true;
    setEditing(false);
    // Attachment operations already persist immediately via the existing API.
    // Even when text edits are cancelled, show their current server state.
    if (attachmentsChanged) router.refresh();
  }

  return (
    <div ref={root} data-savol-question-editor={editing}>
      {editing ? (
        <>
          <Heading id="question-title" tabIndex={-1} className={workspace.questionTitle}>
            {locale === "de" ? "Frage bearbeiten" : "Savolni tahrirlash"}
          </Heading>
          <EditQuestionForm question={question} categories={categories} locale={locale}
            attachments={attachments} onSaved={() => finish()} onCancel={finish} />
        </>
      ) : (
        <>
          {children}
          <div className={workspace.detailActions}>
            {actions}
            <OwnQuestionMenu locale={locale} slug={question.slug} onEdit={() => setEditing(true)} />
          </div>
        </>
      )}
    </div>
  );
}
