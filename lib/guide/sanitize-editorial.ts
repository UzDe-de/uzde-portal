import "server-only";
import sanitizeHtml from "sanitize-html";
import { GUIDE_BODY_LIMIT, isGuideImagePath, isGuideLink } from "./editorial";

function safeCellAttributes(attrs: Record<string, string>) {
  const clean: Record<string, string> = {};
  for (const key of ["colspan", "rowspan"]) {
    const value = Number(attrs[key]);
    if (Number.isInteger(value) && value >= 1 && value <= 50) clean[key] = String(value);
  }
  return clean;
}

export function sanitizeGuideBody(value: string): string {
  return sanitizeHtml(value, {
    allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "s", "h2", "h3", "h4", "ul", "ol", "li", "blockquote", "a", "table", "thead", "tbody", "tr", "th", "td", "img", "aside", "hr"],
    allowedAttributes: { a: ["href"], img: ["src", "alt", "loading", "decoding"], aside: ["data-kind"], ol: ["start"], td: ["colspan", "rowspan"], th: ["colspan", "rowspan"] },
    allowedSchemes: ["https", "http"],
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => { if (!isGuideLink(attribs.href ?? "")) delete attribs.href; return { tagName, attribs }; },
      img: (tagName, attribs) => ({ tagName, attribs: { src: attribs.src ?? "", alt: (attribs.alt ?? "").slice(0, 300), loading: "lazy", decoding: "async" } }),
      td: (tagName, attribs) => ({ tagName, attribs: safeCellAttributes(attribs) }),
      th: (tagName, attribs) => ({ tagName, attribs: safeCellAttributes(attribs) }),
      aside: (tagName, attribs) => ({ tagName, attribs: { "data-kind": attribs["data-kind"] === "warning" ? "warning" : "note" } }),
    },
    exclusiveFilter: frame => frame.tag === "img" && (!isGuideImagePath(frame.attribs.src ?? "") || !frame.attribs.alt?.trim()),
  });
}

export function guideBodyPlainText(html: string): string {
  return sanitizeHtml(html.replace(/<\/(?:p|h[2-4]|li|td|th|tr)>/g, " "), { allowedTags: [], allowedAttributes: {}, textFilter: text => text.replace(/&nbsp;|&#160;/g, " ") }).trim();
}

export function guideBodyWithHeadings(value: string) {
  const headings: { id: string; label: string }[] = [];
  const html = sanitizeGuideBody(value).replace(/<(h[2-4])>([\s\S]*?)<\/\1>/g, (_, tag: string, content: string) => {
    const id = `guide-editorial-${headings.length + 1}`;
    const label = guideBodyPlainText(content).replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
    headings.push({ id, label });
    return `<${tag} id="${id}">${content}</${tag}>`;
  });
  return { html, headings: headings.filter(heading => heading.label) };
}

export function readGuideEditorial(formData: FormData) {
  const field = (key: string) => String(formData.get(key) ?? "").trim();
  const rawUz = field("bodyUz");
  const rawDe = field("bodyDe");
  if (rawUz.length > GUIDE_BODY_LIMIT || rawDe.length > GUIDE_BODY_LIMIT) throw new Error("body_limit");
  const imageUrl = field("imageUrl");
  const imageAltUz = field("imageAltUz");
  const imageAltDe = field("imageAltDe");
  if (imageUrl && (!isGuideImagePath(imageUrl) || !imageAltUz || !imageAltDe || imageAltUz.length > 300 || imageAltDe.length > 300)) throw new Error("image");
  const bodyUz = sanitizeGuideBody(rawUz);
  const bodyDe = sanitizeGuideBody(rawDe);
  // Empty editor documents are stored as NULL so existing structured articles remain unchanged.
  const nonempty = (body: string) => guideBodyPlainText(body) || body.includes("<img ") ? body : null;
  return { bodyUz: nonempty(bodyUz), bodyDe: nonempty(bodyDe), imageUrl: imageUrl || null, imageAltUz: imageUrl ? imageAltUz : null, imageAltDe: imageUrl ? imageAltDe : null };
}
