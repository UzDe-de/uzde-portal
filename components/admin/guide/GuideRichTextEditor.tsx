"use client";

import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import { DOMParser } from "@tiptap/pm/model";
import { addColumnAfter, addRowAfter, deleteColumn, deleteRow, deleteTable } from "@tiptap/pm/tables";
import { guideEditorExtensions } from "./guide-editor-extensions";
import { GUIDE_BODY_LIMIT, GUIDE_IMAGE_ENDPOINT, isGuideImagePath, isGuideLink } from "@/lib/guide/editorial";
import { guideMarkdownToHtml, looksLikeGuideMarkdown } from "@/lib/guide/markdown-import";
import FeaturedImageUpload from "../featured/FeaturedImageUpload";
import styles from "../../guide/GuideEditorial.module.css";

type Props = {
  locale: "uz" | "de";
  name: string;
  initial: string;
  disabled: boolean;
  preview: boolean;
  onBusy: (busy: boolean) => void;
};

const buttonClass = "min-h-9 rounded-md px-2.5 text-sm font-medium hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-emerald-600 disabled:opacity-40 dark:hover:bg-slate-700";

export default function GuideRichTextEditor({ locale, name, initial, disabled, preview, onBusy }: Props) {
  const de = locale === "de";
  const [value, setValue] = useState(initial);
  const [markdown, setMarkdown] = useState("");
  const [error, setError] = useState("");
  const [imagePath, setImagePath] = useState("");
  const [alt, setAlt] = useState("");
  const [imageBusy, setImageBusy] = useState(false);
  const importDialog = useRef<HTMLDialogElement>(null);
  const imageDialog = useRef<HTMLDialogElement>(null);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: guideEditorExtensions(),
    content: initial,
    editorProps: {
      attributes: { class: `${styles.body} min-h-64 p-4 outline-none`, "aria-label": de ? "Artikeltext" : "Maqola matni", role: "textbox", "aria-multiline": "true" },
      handlePaste(view, event) {
        const plain = event.clipboardData?.getData("text/plain") ?? "";
        if (!looksLikeGuideMarkdown(plain)) return false;
        if (plain.length > GUIDE_BODY_LIMIT) { setError(de ? "Der Text ist zu lang." : "Matn juda uzun."); return true; }
        const html = guideMarkdownToHtml(plain);
        // Use the active editor's schema and the original selection, not raw HTML insertion.
        const holder = document.createElement("div");
        holder.innerHTML = html;
        const slice = DOMParser.fromSchema(view.state.schema).parseSlice(holder);
        view.dispatch(view.state.tr.replaceSelection(slice).scrollIntoView());
        return true;
      },
    },
    onUpdate: ({ editor }) => setValue(editor.isEmpty ? "" : editor.getHTML()),
  });
  useEffect(() => {
    editor?.setEditable(!disabled && !preview, false);
  }, [editor, disabled, preview]);
  const active = useEditorState({ editor, selector: ({ editor: e }) => ({
    bold: e?.isActive("bold"), italic: e?.isActive("italic"), underline: e?.isActive("underline"),
    h2: e?.isActive("heading", { level: 2 }), h3: e?.isActive("heading", { level: 3 }), h4: e?.isActive("heading", { level: 4 }),
    ul: e?.isActive("bulletList"), ol: e?.isActive("orderedList"), quote: e?.isActive("blockquote"), table: e?.isActive("table"), callout: e?.isActive("guideCallout"),
  }) });
  if (!editor) return <><input type="hidden" name={name} value={value} /><p className="p-4 text-sm">{de ? "Editor wird geladen…" : "Muharrir yuklanmoqda…"}</p></>;
  const tools = [
    { text: "B", label: de ? "Fett" : "Qalin", active: active?.bold, run: () => editor.chain().focus().toggleBold().run() },
    { text: "I", label: de ? "Kursiv" : "Kursiv", active: active?.italic, run: () => editor.chain().focus().toggleItalic().run() },
    { text: "U", label: de ? "Unterstreichen" : "Tagiga çiziş", active: active?.underline, run: () => editor.chain().focus().toggleUnderline().run() },
    { text: "H2", label: "H2", active: active?.h2, run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { text: "H3", label: "H3", active: active?.h3, run: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
    { text: "H4", label: "H4", active: active?.h4, run: () => editor.chain().focus().toggleHeading({ level: 4 }).run() },
    { text: "¶", label: de ? "Absatz" : "Paragraf", run: () => editor.chain().focus().setParagraph().run() },
    { text: "•", label: de ? "Aufzählung" : "Belgili röyxat", active: active?.ul, run: () => editor.chain().focus().toggleBulletList().run() },
    { text: "1.", label: de ? "Nummerierung" : "Raqamli röyxat", active: active?.ol, run: () => editor.chain().focus().toggleOrderedList().run() },
    { text: "❝", label: de ? "Zitat" : "Iqtibos", active: active?.quote, run: () => editor.chain().focus().toggleBlockquote().run() },
    { text: de ? "Link" : "Havola", label: de ? "Link bearbeiten" : "Havolani tahrirlaş", run: () => {
      const url = window.prompt("URL", editor.getAttributes("link").href ?? "https://");
      if (url === null) return;
      if (!url) editor.chain().focus().extendMarkRange("link").unsetLink().run();
      else if (isGuideLink(url)) editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
      else setError(de ? "Ungültiger HTTP(S)-Link." : "HTTP(S) havola notöğri.");
    } },
    { text: de ? "Hinweis" : "Eslatma", label: de ? "Hinweis" : "Eslatma", run: () => editor.chain().focus().toggleWrap("guideCallout", { kind: "note" }).run() },
    { text: de ? "Warnung" : "Ogohlantiriş", label: de ? "Warnung" : "Ogohlantiriş", run: () => editor.chain().focus().toggleWrap("guideCallout", { kind: "warning" }).run() },
    { text: de ? "Tabelle" : "Jadval", label: de ? "Tabelle einfügen" : "Jadval qöşiş", run: () => {
      const row = (type: string) => ({ type: "tableRow", content: Array.from({ length: 2 }, () => ({ type, content: [{ type: "paragraph" }] })) });
      editor.chain().focus().insertContent({ type: "table", content: [row("tableHeader"), row("tableCell"), row("tableCell")] }).run();
    } },
    { text: "↶", label: de ? "Rückgängig" : "Ortga", run: () => editor.chain().focus().undo().run() },
    { text: "↷", label: de ? "Wiederholen" : "Qaytarış", run: () => editor.chain().focus().redo().run() },
  ];
  const tableTools = [
    [de ? "+ Zeile" : "+ Qator", addRowAfter], [de ? "+ Spalte" : "+ Ustun", addColumnAfter],
    [de ? "− Zeile" : "− Qator", deleteRow], [de ? "− Spalte" : "− Ustun", deleteColumn],
    [de ? "Tabelle löschen" : "Jadvalni öçiriş", deleteTable],
  ] as const;
  const dialogClass = "fixed inset-0 m-auto max-h-[85dvh] w-[min(94vw,42rem)] max-w-none overflow-auto rounded-xl border border-slate-200 bg-white p-5 text-slate-950 shadow-xl backdrop:bg-black/50 dark:border-slate-700 dark:bg-slate-900 dark:text-white";
  const closeClass = "rounded-lg border border-slate-300 px-4 py-2 text-sm dark:border-slate-600";
  const primaryClass = "rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50";
  return <div className={preview ? "min-w-0" : "min-w-0 overflow-hidden rounded-xl border border-slate-300 dark:border-slate-700"}>
    <input type="hidden" name={name} value={value} />
    {!preview && <div role="group" aria-label={de ? "Textformatierung" : "Matn formati"} className="flex flex-wrap gap-1 border-b border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-800">
      {tools.map(tool => <button key={tool.label} type="button" title={tool.label} aria-label={tool.label} aria-pressed={tool.active ?? false} disabled={disabled || imageBusy} className={`${buttonClass} ${tool.active ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-white" : ""}`} onMouseDown={e => e.preventDefault()} onClick={tool.run}>{tool.text}</button>)}
      <button type="button" className={buttonClass} aria-label={de ? "Bild einfügen" : "Rasm qöşiş"} disabled={disabled || imageBusy} onMouseDown={e => e.preventDefault()} onClick={() => imageDialog.current?.showModal()}>{de ? "Bild" : "Rasm"}</button>
      <button type="button" className={buttonClass} aria-label={de ? "Markdown importieren" : "Markdown import qiliş"} disabled={disabled || imageBusy} onMouseDown={e => e.preventDefault()} onClick={() => importDialog.current?.showModal()}>Markdown</button>
      {active?.table && <div className="flex w-full flex-wrap gap-1 border-t border-slate-200 pt-2 dark:border-slate-700">{tableTools.map(([label, command]) => <button key={label} type="button" disabled={disabled} className={buttonClass} onMouseDown={e => e.preventDefault()} onClick={() => { editor.commands.focus(); command(editor.state, editor.view.dispatch); }}>{label}</button>)}</div>}
    </div>}
    <EditorContent editor={editor} />
    {!preview && error && <p role="alert" className="px-4 pb-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
    <dialog ref={importDialog} className={dialogClass} aria-label="Markdown">
      <h3 className="text-lg font-semibold">Markdown</h3>
      <p className="my-2 text-sm text-slate-500">{de ? "Fügt den formatierten Text an der aktuellen Position ein." : "Formatlangan matn kursor turgan joyga qöşiladi."}</p>
      <textarea aria-label="Markdown" value={markdown} onChange={e => setMarkdown(e.target.value)} rows={10} maxLength={GUIDE_BODY_LIMIT} className="w-full rounded-lg border p-3 font-mono text-sm dark:border-slate-600" />
      <div className="mt-4 flex flex-wrap justify-end gap-2"><button type="button" className={closeClass} onClick={() => importDialog.current?.close()}>{de ? "Abbrechen" : "Bekor qiliş"}</button>
        <button type="button" disabled={!markdown.trim() || disabled} className={primaryClass} onClick={() => { editor.chain().focus().insertContent(guideMarkdownToHtml(markdown)).run(); setMarkdown(""); importDialog.current?.close(); }}>{de ? "Einfügen" : "Qöşiş"}</button></div>
    </dialog>
    <dialog ref={imageDialog} className={dialogClass} aria-label={de ? "Bild einfügen" : "Rasm qöşiş"} onCancel={e => { if (imageBusy) e.preventDefault(); }}>
      <h3 className="mb-3 text-lg font-semibold">{de ? "Bild einfügen" : "Matnga rasm qöşiş"}</h3>
      <FeaturedImageUpload locale={locale} endpoint={GUIDE_IMAGE_ENDPOINT} path={imagePath} onUploaded={setImagePath} onBusy={busy => { setImageBusy(busy); onBusy(busy); }} disabled={disabled} />
      <label className="mt-3 block text-sm">{de ? "Bildbeschreibung (Alt-Text)" : "Rasm tavsifi (Alt matn)"}<input value={alt} onChange={e => setAlt(e.target.value)} maxLength={300} className="mt-1 w-full rounded-lg border p-2 dark:border-slate-600" /></label>
      <div className="mt-4 flex flex-wrap justify-end gap-2"><button type="button" disabled={imageBusy} className={closeClass} onClick={() => imageDialog.current?.close()}>{de ? "Abbrechen" : "Bekor qiliş"}</button>
        <button type="button" disabled={disabled || imageBusy || !isGuideImagePath(imagePath) || !alt.trim()} className={primaryClass} onClick={() => { editor.chain().focus().insertContent({ type: "guideImage", attrs: { src: imagePath, alt: alt.trim() } }).run(); setImagePath(""); setAlt(""); imageDialog.current?.close(); }}>{de ? "Einfügen" : "Qöşiş"}</button></div>
    </dialog>
  </div>;
}
