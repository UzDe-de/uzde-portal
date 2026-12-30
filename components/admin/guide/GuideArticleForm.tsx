"use client";

import { useActionState, useState, type ReactNode } from "react";
import type { AdminGuideArticle, AdminGuideCategorySlug } from "@/lib/guide/admin-guide-repository";
import { GUIDE_IMAGE_ENDPOINT, isGuideImagePath } from "@/lib/guide/editorial";
import FeaturedImageUpload from "../featured/FeaturedImageUpload";
import GuideRichTextEditor from "./GuideRichTextEditor";
import editorialStyles from "../../guide/GuideEditorial.module.css";

type State = { error: string | null };
type Props = { locale: "uz" | "de"; article?: AdminGuideArticle; formAction: (state: State, data: FormData) => Promise<State> };

const categories:
  ReadonlyArray<{
    value: AdminGuideCategorySlug;
    uz: string;
    de: string;
  }> = [
    {
      value:
        "coming-to-germany",
      uz:
        "Germaniyaga keliş",
      de:
        "Nach Deutschland kommen",
    },
    {
      value:
        "visas",
      uz:
        "Vizalar",
      de:
        "Visa",
    },
    {
      value:
        "family",
      uz:
        "Oila",
      de:
        "Familie",
    },
    {
      value:
        "invitation",
      uz:
        "Taklifnoma",
      de:
        "Einladung",
    },
    {
      value:
        "embassy-and-appointments",
      uz:
        "Elçixona va terminlar",
      de:
        "Botschaft und Termine",
    },
    {
      value:
        "documents",
      uz:
        "Hujjatlar",
      de:
        "Dokumente",
    },
    {
      value:
        "language-and-certificates",
      uz:
        "Til va sertifikatlar",
      de:
        "Sprache und Zertifikate",
    },
    {
      value:
        "education",
      uz:
        "Ta’lim",
      de:
        "Bildung",
    },
    {
      value:
        "work-and-career",
      uz:
        "Iş va karyera",
      de:
        "Arbeit und Karriere",
    },
    {
      value:
        "after-arrival",
      uz:
        "Kelgandan keyin",
      de:
        "Nach der Ankunft",
    },
    {
      value:
        "recognition",
      uz:
        "Tan oliş",
      de:
        "Anerkennung",
    },
    {
      value:
        "transport-and-driving",
      uz:
        "Transport va haydovçilik",
      de:
        "Verkehr & Führerschein",
    },
    {
      value:
        "housing-and-living",
      uz:
        "Uy-joy va yaşaş",
      de:
        "Wohnen",
    },
    {
      value:
        "integration",
      uz:
        "Integratsiya",
      de:
        "Integration",
    },
    {
      value:
        "travel-and-customs",
      uz:
        "Sayohat va bojxona",
      de:
        "Reisen & Zoll",
    },
  ];

const panel = "min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-700 dark:bg-slate-900";
const input = "mt-1.5 w-full min-w-0 rounded-lg border border-slate-300 bg-transparent px-3 py-2.5 text-sm font-normal text-slate-950 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 dark:border-slate-600 dark:text-white";
const secondary = "rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:hover:bg-slate-800";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block min-w-0 text-sm font-semibold text-slate-700 dark:text-slate-200">{label}{children}</label>;
}

function legacyValues(article?: AdminGuideArticle) {
  const values: Record<string, string> = {};
  for (const lang of ["Uz", "De"] as const) {
    values[`facts${lang}`] = article?.[`facts${lang}`].map(f => `${f.label} | ${f.value}`).join("\n") ?? "";
    values[`sections${lang}`] = article && Object.keys(article[`sections${lang}`]).length ? JSON.stringify(article[`sections${lang}`], null, 2) : "";
    values[`steps${lang}`] = article?.[`steps${lang}`].map(s => `${s.title} | ${s.description}`).join("\n") ?? "";
    values[`faq${lang}`] = article?.[`faq${lang}`].map(f => `${f.question} | ${f.answer}`).join("\n") ?? "";
  }
  return values;
}

export default function GuideArticleForm({ locale, article, formAction }: Props) {
  const de = locale === "de";
  const l = (uz: string, german: string) => de ? german : uz;
  const [state, action, pending] = useActionState(formAction, { error: null });
  const [lang, setLang] = useState<"Uz" | "De">(de ? "De" : "Uz");
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const loading = pending || Object.values(busy).some(Boolean);
  const setUploadBusy = (key: string, value: boolean) => setBusy(current => ({ ...current, [key]: value }));
  const [values, setValues] = useState<Record<string, string>>(() => ({
    slug: article?.slug ?? "",
    categorySlug: article?.categorySlug ?? "coming-to-germany",
    titleUz: article?.titleUz ?? "", titleDe: article?.titleDe ?? "",
    excerptUz: article?.excerptUz ?? "", excerptDe: article?.excerptDe ?? "",
    introUz: article?.introUz ?? "", introDe: article?.introDe ?? "",
    readingTimeUz: article?.readingTimeUz ?? "", readingTimeDe: article?.readingTimeDe ?? "",
    lastReviewedAt: article?.lastReviewedAt ?? "",
    imageUrl: article?.imageUrl ?? "", imageAltUz: article?.imageAltUz ?? "", imageAltDe: article?.imageAltDe ?? "",
    relatedArticleSlugs: article?.relatedArticleSlugs.join(", ") ?? "",
    ...legacyValues(article),
  }));
  const [sources, setSources] = useState(() => (article?.sources ?? []).map((source, i) => ({ ...source, key: i })));
  const [nextSourceKey, setNextSourceKey] = useState(sources.length);
  const set = (key: string, value: string) => setValues(old => ({ ...old, [key]: value }));
  const field = (name: string, label: string, multiline = false, rows = 3) => <Field label={label}>{multiline ?
    <textarea name={name} rows={rows} value={values[name] ?? ""} onChange={e => set(name, e.target.value)} className={input} disabled={pending} /> :
    <input name={name} value={values[name] ?? ""} onChange={e => set(name, e.target.value)} className={input} disabled={pending} />}</Field>;
  const sourceValue = sources.map(s => [s.title, s.organization, s.url, s.language].join(" | ")).join("\n");
  const hasLegacy = Object.values(legacyValues(article)).some(Boolean);
  return (
    <form action={action} className="space-y-5 pb-24" onSubmit={event => { if (loading || preview) event.preventDefault(); }}>
      {article && <input type="hidden" name="articleId" value={article.id} />}
      <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(240px,300px)]">
        <div className="min-w-0 space-y-5">
          <section className={panel}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-700">
              <div role="group" aria-label={l("Kontent tili", "Inhaltssprache")} className="flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                {(["Uz", "De"] as const).map(code => <button key={code} type="button" className={`rounded-md px-4 py-2 text-sm font-semibold ${lang === code ? "bg-white shadow-sm dark:bg-slate-700" : "text-slate-500"}`} aria-pressed={lang === code} onClick={() => setLang(code)}>{code === "Uz" ? "Özbekça" : "Deutsch"}</button>)}
              </div>
              <button type="button" disabled={loading} onClick={() => setPreview(!preview)} className={secondary}>{preview ? l("Tahrirlaşga qaytiş", "Zur Bearbeitung") : l("Oldindan körib çiqiş", "Vorschau")}</button>
            </div>
            {(["Uz", "De"] as const).map(code => <div key={code} hidden={lang !== code} className="min-w-0 pt-5">
              <div hidden={preview} className="space-y-4">
                {field(`title${code}`, l("Sarlavha *", "Titel *"))}
                {field(`excerpt${code}`, l("Qisqa tavsif *", "Kurzbeschreibung *"), true, 2)}
                {field(`intro${code}`, l("Kiriş *", "Einleitung *"), true, 3)}
                {field(`readingTime${code}`, l("Öqiş vaqti *", "Lesezeit *"))}
                <p className="text-sm font-semibold">{l("Maqola matni", "Artikeltext")}</p>
                <p className="text-xs text-slate-500">{l("Markdown matnini bevosita joylaştiring yoki Markdown tugmasidan foydalaning.", "Markdown direkt einfügen oder über die Markdown-Schaltfläche importieren.")}</p>
              </div>
              {preview && <div className="mb-5 space-y-3">
                <h2 className="text-3xl font-semibold tracking-tight">{values[`title${code}`] || l("Sarlavha", "Titel")}</h2>
                <p className="text-lg text-slate-500">{values[`excerpt${code}`]}</p>
                <p className="text-xs text-slate-500">{values[`readingTime${code}`]} · {values.lastReviewedAt}</p>
                {isGuideImagePath(values.imageUrl) && (
                  // eslint-disable-next-line @next/next/no-img-element -- Preview of uploaded WebP.
                  <img src={values.imageUrl} alt={values[`imageAlt${code}`]} className={editorialStyles.cover} />
                )}
                <p className="whitespace-pre-line leading-7">{values[`intro${code}`]}</p>
              </div>}
              <GuideRichTextEditor locale={locale} name={`body${code}`} initial={article?.[`body${code}`] ?? ""} disabled={pending} preview={preview} onBusy={value => setUploadBusy(`body${code}`, value)} />
              {preview && hasLegacy && <p className="mt-4 text-sm text-slate-500">{l("Mavjud strukturali bölimlar naşrda ham saqlanadi.", "Bestehende strukturierte Abschnitte bleiben im veröffentlichten Artikel erhalten.")}</p>}
              {preview && sources.length > 0 && <div className="mt-6 border-t pt-4 dark:border-slate-700"><h3 className="font-semibold">{l("Rasmiy manbalar", "Offizielle Quellen")}</h3>{sources.map(s => <p key={s.key} className="mt-2 text-sm">{s.title} · {s.organization}</p>)}</div>}
            </div>)}
          </section>
          <section hidden={preview} className={panel}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-semibold">{l("Rasmiy manbalar", "Offizielle Quellen")}</h2><button type="button" className={secondary} disabled={pending} onClick={() => { setSources(old => [...old, { key: nextSourceKey, title: "", organization: "", url: "", language: "de" }]); setNextSourceKey(k => k + 1); }}>{l("+ Manba qöşiş", "+ Quelle hinzufügen")}</button></div>
            <input type="hidden" name="sources" value={sourceValue} />
            <div className="space-y-3">
              {sources.map(source => <div key={source.key} className="grid gap-3 rounded-lg border border-slate-200 p-3 sm:grid-cols-2 dark:border-slate-700">
                {(["title", "organization", "url"] as const).map(key => <Field key={key} label={key === "title" ? l("Nomi", "Titel") : key === "organization" ? l("Taşkilot", "Organisation") : "URL"}><input className={input} value={source[key]} disabled={pending} onChange={e => setSources(old => old.map(s => s.key === source.key ? { ...s, [key]: e.target.value } : s))} /></Field>)}
                <Field label={l("Manba tili", "Quellensprache")}><select className={input} value={source.language} disabled={pending} onChange={e => setSources(old => old.map(s => s.key === source.key ? { ...s, language: e.target.value === "en" ? "en" : e.target.value === "uz" ? "uz" : "de" } : s))}><option value="de">Deutsch</option><option value="en">English</option><option value="uz">Özbekça</option></select></Field>
                <button type="button" disabled={pending} className="justify-self-start text-sm font-semibold text-red-600" onClick={() => setSources(old => old.filter(s => s.key !== source.key))}>{l("Öçiriş", "Entfernen")}</button>
              </div>)}
            </div>
          </section>
          <details hidden={preview} className={panel}>
            <summary className="cursor-pointer font-semibold">{l("Mavjud strukturali bölimlar va boğlanişlar", "Bestehende strukturierte Inhalte und Verknüpfungen")}</summary>
            <p className="my-3 text-sm text-slate-500">{l("Eski maqolalardagi faktlar, bosqiçlar va savol-javoblar. Yangi maqolalar uçun yuqoridagi vizual muharrir yetarli.", "Bestehende Fakten, Abschnitte, Schritte und FAQ. Für neue Artikel genügt der visuelle Editor.")}</p>
            {(["Uz", "De"] as const).map(code => <div key={code} className="mt-4 grid gap-3"><h3 className="font-semibold">{code === "Uz" ? "Özbekça" : "Deutsch"}</h3>{field(`facts${code}`, l("Faktlar (nom | qiymat)", "Fakten (Name | Wert)"), true)}{field(`sections${code}`, "Sections JSON", true, 5)}{field(`steps${code}`, l("Bosqiçlar (nom | tavsif)", "Schritte (Titel | Beschreibung)"), true)}{field(`faq${code}`, "FAQ", true)}</div>)}
            <div className="mt-4">{field("relatedArticleSlugs", l("Boğliq maqolalar (slug)", "Verwandte Artikel (Slug)"), true)}</div>
          </details>
        </div>
        <aside className="min-w-0 space-y-5">
          <section className={`${panel} space-y-4`}>
            <h2 className="text-lg font-semibold">{l("Naşr sozlamalari", "Veröffentlichung")}</h2>
            <p className="text-sm text-slate-500">{article ? (article.status === "published" ? l("Naşr qilingan", "Veröffentlicht") : article.status === "archived" ? l("Arxivlangan", "Archiviert") : l("Qoralama", "Entwurf")) : l("Yangi qoralama", "Neuer Entwurf")}</p>
            {field("slug", "Slug *")}
            <Field label={l("Kategoriya *", "Kategorie *")}><select name="categorySlug" value={values.categorySlug} disabled={pending} onChange={e => set("categorySlug", e.target.value)} className={input}>{categories.map(c => <option key={c.value} value={c.value}>{c[locale]}</option>)}</select></Field>
            <Field label={l("Oxirgi tekşiruv sanasi *", "Zuletzt geprüft am *")}><input type="date" name="lastReviewedAt" value={values.lastReviewedAt} disabled={pending} onChange={e => set("lastReviewedAt", e.target.value)} className={input} /></Field>
            <p className="text-xs leading-5 text-slate-500">{l("UZ va DE majburiy maydonlarini töldiring. Naşr qiliş va arxivlaş Qöllanma röyxatida.", "Pflichtfelder auf UZ und DE ausfüllen. Veröffentlichung und Archivierung in der Artikelliste.")}</p>
          </section>
          <section className={`${panel} space-y-3`}>
            <h2 className="text-lg font-semibold">{l("Asosiy rasm", "Titelbild")}</h2>
            <input type="hidden" name="imageUrl" value={values.imageUrl} />
            <FeaturedImageUpload locale={locale} path={values.imageUrl} endpoint={GUIDE_IMAGE_ENDPOINT} disabled={pending} onUploaded={path => set("imageUrl", path)} onBusy={value => setUploadBusy("cover", value)} />
            {values.imageUrl && <button type="button" className="text-sm font-semibold text-red-600" disabled={loading} onClick={() => set("imageUrl", "")}>{l("Rasmni olib taşlaş", "Bild entfernen")}</button>}
            {field("imageAltUz", l("Rasm tavsifi (UZ)", "Bildbeschreibung (UZ)"))}
            {field("imageAltDe", l("Rasm tavsifi (DE)", "Bildbeschreibung (DE)"))}
          </section>
          <section className={panel}>
            {state.error && <p role="alert" className="mb-3 text-sm text-red-600 dark:text-red-400">{state.error}</p>}
            <button type="submit" disabled={loading || preview} className="w-full rounded-lg bg-slate-950 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-white dark:text-slate-950">{pending ? l("Saqlanmoqda…", "Wird gespeichert…") : article ? l("Özgarişlarni saqlaş", "Änderungen speichern") : l("Qoralamani saqlaş", "Als Entwurf speichern")}</button>
            {preview && <p className="mt-2 text-xs text-slate-500">{l("Saqlaş uçun tahrirlaş rejimiga qayting.", "Zum Speichern zur Bearbeitung zurückkehren.")}</p>}
          </section>
        </aside>
      </div>
    </form>
  );
}
