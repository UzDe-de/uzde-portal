import { isGuideLink } from "./editorial";

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

function inline(text: string): string {
  // Parse the supported inline syntax before escaping; never accept raw HTML.
  const token = /\[([^\]\n]+)\]\((https?:\/\/[^\s()]+)\)|\*\*([^*\n]+)\*\*|__([^_\n]+)__|\*([^*\n]+)\*|_([^_\n]+)_|~~([^~\n]+)~~/g;
  let html = "";
  let end = 0;
  for (const match of text.matchAll(token)) {
    const start = match.index ?? 0;
    html += escape(text.slice(end, start));
    if (match[1] && match[2] && isGuideLink(match[2])) html += `<a href="${escape(match[2])}">${escape(match[1])}</a>`;
    else if (match[3] || match[4]) html += `<strong>${escape(match[3] ?? match[4])}</strong>`;
    else if (match[5] || match[6]) html += `<em>${escape(match[5] ?? match[6])}</em>`;
    else if (match[7]) html += `<s>${escape(match[7])}</s>`;
    else html += escape(match[0]);
    end = start + match[0].length;
  }
  return html + escape(text.slice(end));
}

const cells = (line: string) => line.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map(cell => cell.trim().replace(/\\\|/g, "|"));
const tableSeparator = (line: string) => line.includes("|") && cells(line).every(cell => /^:?-{3,}:?$/.test(cell));
const heading = /^(#{1,6})\s+(.+)$/;
const list = /^(?:([-+*])|(\d+)[.)])\s+(.+)$/;
const rule = /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/;

export function looksLikeGuideMarkdown(text: string): boolean {
  return text.split(/\r?\n/).some(line => heading.test(line) || list.test(line) || tableSeparator(line) || /^>\s/.test(line)) || /\*\*[^*\n]+\*\*/.test(text);
}

/** Deliberately limited editorial Markdown: headings, paragraphs, simple lists,
 * tables, links, emphasis, quotes and note/warning callouts. Unrecognized syntax
 * is preserved as escaped text instead of being silently discarded. */
export function guideMarkdownToHtml(markdown: string): string {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const output: string[] = [];
  let i = 0;
  const paragraph = (value: string) => `<p>${inline(value)}</p>`;
  const startBlock = (index: number) => !lines[index]?.trim() || heading.test(lines[index]) || list.test(lines[index]) || /^>\s?/.test(lines[index]) || rule.test(lines[index]) || (lines[index].includes("|") && tableSeparator(lines[index + 1] ?? ""));
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    const header = heading.exec(line);
    if (header) {
      const level = Math.min(4, Math.max(2, header[1].length));
      output.push(`<h${level}>${inline(header[2])}</h${level}>`); i++; continue;
    }
    if (line.includes("|") && tableSeparator(lines[i + 1] ?? "")) {
      const headers = cells(line);
      const separators = cells(lines[i + 1]);
      let next = i + 2;
      const rows: string[][] = [];
      while (next < lines.length && lines[next].trim() && lines[next].includes("|") && !heading.test(lines[next])) {
        rows.push(cells(lines[next])); next++;
      }
      if (headers.length === separators.length && rows.every(row => row.length === headers.length)) {
        const tr = (row: string[], tag: string) => `<tr>${row.map(cell => `<${tag}>${paragraph(cell)}</${tag}>`).join("")}</tr>`;
        output.push(`<table><thead>${tr(headers, "th")}</thead><tbody>${rows.map(row => tr(row, "td")).join("")}</tbody></table>`);
      } else {
        output.push(lines.slice(i, next).map(paragraph).join(""));
      }
      i = next; continue;
    }
    const item = list.exec(line);
    if (item) {
      const ordered = Boolean(item[2]);
      const tag = ordered ? "ol" : "ul";
      const items: string[] = [];
      let match: RegExpExecArray | null;
      while (i < lines.length && (match = list.exec(lines[i])) && Boolean(match[2]) === ordered) {
        items.push(`<li>${paragraph(match[3])}</li>`); i++;
      }
      output.push(`<${tag}${ordered && item[2] !== "1" ? ` start="${Number(item[2])}"` : ""}>${items.join("")}</${tag}>`);
      continue;
    }
    if (/^>\s?/.test(line)) {
      const quoted: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) quoted.push(lines[i++].replace(/^>\s?/, ""));
      const marker = /^\[!(NOTE|IMPORTANT|WARNING|CAUTION)\]$/i.exec(quoted[0] ?? "");
      const content = (marker ? quoted.slice(1) : quoted).map(paragraph).join("") || "<p></p>";
      output.push(marker ? `<aside data-kind="${/warning|caution/i.test(marker[1]) ? "warning" : "note"}">${content}</aside>` : `<blockquote>${content}</blockquote>`);
      continue;
    }
    if (rule.test(line)) { output.push("<hr>"); i++; continue; }
    const paragraphLines = [line]; i++;
    while (i < lines.length && !startBlock(i)) paragraphLines.push(lines[i++]);
    output.push(paragraph(paragraphLines.join(" ")));
  }
  return output.join("");
}
