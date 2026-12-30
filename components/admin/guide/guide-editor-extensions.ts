import { Extension, Node, mergeAttributes } from "@tiptap/react";
import { tableEditing, goToNextCell } from "@tiptap/pm/tables";
import StarterKit from "@tiptap/starter-kit";
import { isGuideImagePath, isGuideLink } from "@/lib/guide/editorial";

// ProseMirror table editing is already installed via @tiptap/pm. No new dependency.
const table = Node.create({
  name: "table",
  group: "block",
  content: "tableRow+",
  isolating: true,
  parseHTML: () => [{ tag: "table" }],
  renderHTML: () => ["table", ["tbody", 0]],
});
const row = Node.create({
  name: "tableRow",
  content: "(tableCell | tableHeader)*",
  parseHTML: () => [{ tag: "tr" }],
  renderHTML: () => ["tr", 0],
});
const cell = (name: "tableCell" | "tableHeader", tag: "td" | "th") => Node.create({
  name,
  content: "block+",
  isolating: true,
  addAttributes() {
    return {
      colspan: { default: 1, parseHTML: el => Number(el.getAttribute("colspan")) || 1 },
      rowspan: { default: 1, parseHTML: el => Number(el.getAttribute("rowspan")) || 1 },
      colwidth: { default: null, rendered: false },
    };
  },
  parseHTML: () => [{ tag }],
  renderHTML: ({ HTMLAttributes }) => [tag, mergeAttributes(HTMLAttributes), 0],
});
const tables = Extension.create({
  name: "guideTables",
  extendNodeSchema(extension) {
    const roles: Record<string, string> = { table: "table", tableRow: "row", tableCell: "cell", tableHeader: "header_cell" };
    return roles[extension.name] ? { tableRole: roles[extension.name] } : {};
  },
  addProseMirrorPlugins: () => [tableEditing()],
  addKeyboardShortcuts() {
    return {
      Tab: () => goToNextCell(1)(this.editor.state, this.editor.view.dispatch),
      "Shift-Tab": () => goToNextCell(-1)(this.editor.state, this.editor.view.dispatch),
    };
  },
});
const image = Node.create({
  name: "guideImage",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes: () => ({ src: { default: "" }, alt: { default: "" } }),
  parseHTML: () => [{ tag: "img[src]", getAttrs: node => isGuideImagePath(node.getAttribute("src") ?? "") && Boolean(node.getAttribute("alt")?.trim()) ? null : false }],
  renderHTML: ({ HTMLAttributes }) => ["img", mergeAttributes(HTMLAttributes, { loading: "lazy", decoding: "async" })],
});
const callout = Node.create({
  name: "guideCallout",
  group: "block",
  content: "block+",
  defining: true,
  addAttributes: () => ({
    kind: { default: "note", parseHTML: el => el.getAttribute("data-kind") === "warning" ? "warning" : "note", renderHTML: attrs => ({ "data-kind": attrs.kind === "warning" ? "warning" : "note" }) },
  }),
  parseHTML: () => [{ tag: "aside[data-kind]" }],
  renderHTML: ({ HTMLAttributes }) => ["aside", HTMLAttributes, 0],
});

export function guideEditorExtensions() {
  return [
    StarterKit.configure({
      heading: { levels: [2, 3, 4] },
      code: false,
      codeBlock: false,
      link: { openOnClick: false, protocols: ["https", "http"], isAllowedUri: url => isGuideLink(url) },
    }),
    table, row, cell("tableCell", "td"), cell("tableHeader", "th"), tables, image, callout,
  ];
}
