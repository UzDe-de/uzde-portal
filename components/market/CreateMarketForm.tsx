"use client";
import MarketFormPreview from "./MarketFormPreview";
import FormDropdown from "./MarketFormDropdown";
import { marketCategories, marketCategoryLabels } from "@/lib/market/market-category";
import { Tag, ShoppingBag, Gift, ImagePlus } from "lucide-react";
import styles from "./CreateMarketForm.module.css";

import Image from "next/image";


import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import MarketContactFields from "@/components/market/MarketContactFields";
import MarketCityCombobox from "@/components/market/MarketCityCombobox";
import { createMarketDraftAction, publishCreatedMarketListing, type CreateMarketState } from "@/app/market/new/actions";

type Props = Readonly<{
  locale: "uz" | "de";
}>;
const initialState: CreateMarketState = {
  error: null,
  values: { category: "items", listingType: "", locationId: "", title: "", description: "", priceAmount: "", priceType: "fixed", contentLanguage: "uz", telegram: "", whatsapp: "", phone: "", email: "" },
  revision: 0,
};
const MARKET_ORIGINAL_MAX_BYTES = 30 * 1024 * 1024;
const MARKET_ALLOWED_TYPES = new Set([
  "image/jpeg", "image/png", "image/webp", "image/heic", "image/heif",
]);

async function optimizeMarketUpload(file: File): Promise<Blob> {
  const response = await fetch("/api/market/images/optimize", {
    method: "POST",
    headers: { "Content-Type": file.type || "application/octet-stream" },
    body: file,
  });

  if (!response.ok) {
    const result = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(`Image optimization failed: ${result?.error ?? response.status}`);
  }

  if (response.headers.get("content-type") !== "image/webp") {
    throw new Error("Invalid optimized image format");
  }

  const optimized = await response.blob();

  if (optimized.size < 1 || optimized.size > 5 * 1024 * 1024) {
    throw new Error("Invalid optimized image size");
  }

  return optimized;
}

async function marketRequestError(response: Response, step: string): Promise<Error> {
  const body = await response.json().catch(() => null) as { error?: string } | null;
  return new Error(`${step}: ${body?.error ?? `HTTP ${response.status}`} (${response.status})`);
}

const control = "min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-950 focus-visible:outline-2 focus-visible:outline-emerald-600 dark:border-[var(--uzde-home-border,#292e36)] dark:bg-[var(--uzde-home-card,#191d23)] dark:text-white";

export default function CreateMarketForm({ locale }: Props) {
  const [state, action, pending] = useActionState(createMarketDraftAction, initialState);
  const router = useRouter();
  const [preview, setPreview] = useState(initialState.values);
  const [previewCity, setPreviewCity] = useState("");
  const [previousValues, setPreviousValues] = useState(state.values);
  if (previousValues !== state.values) {
    setPreviousValues(state.values);
    setPreview(state.values);
  }
  function updatePreview<K extends keyof typeof initialState.values>(key: K, value: (typeof initialState.values)[K]) {
    setPreview(previous => ({ ...previous, [key]: value }));
  }
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const previewUrls = useRef<string[]>([]);
  useEffect(() => () => {
    previewUrls.current.forEach(url => URL.revokeObjectURL(url));
  }, []);
  useEffect(() => { if (!state.error) return; const target = document.getElementById(state.errorField ?? "market-form-error"); target?.scrollIntoView({ behavior: "smooth", block: "center" }); if (target instanceof HTMLElement) target.focus({ preventScroll: true }); }, [state.error, state.revision, state.errorField]);
  const [progress, setProgress] = useState("");
  const [uploadError, setUploadError] = useState("");
  const started = useRef<string | null>(null);
  const [working, setWorking] = useState(false);
  useEffect(() => {
    if (!state.createdId || started.current === state.createdId) return;
    const id = state.createdId;
    started.current = id;
    let active = true;
    async function finish() {
      setWorking(true);
      try {
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          if (!active) return;
          setProgress(`${i + 1}/${files.length}`);
          const endpoint = `/api/market/listings/${id}/images`;
          const optimized = await optimizeMarketUpload(file);
            const reserved = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contentType: "image/webp", byteSize: optimized.size }) });
          if (!reserved.ok) throw await marketRequestError(reserved, "Image reservation");
          const { imageId } = await reserved.json() as { imageId: string };
          try {
            const uploaded = await fetch(`${endpoint}/${imageId}/upload`, { method: "PUT", headers: { "Content-Type": "image/webp" }, body: optimized });
            if (!uploaded.ok) throw await marketRequestError(uploaded, "Image upload");
            const confirmed = await fetch(`${endpoint}/${imageId}/confirm`, { method: "POST" });
            if (!confirmed.ok) throw await marketRequestError(confirmed, "Image confirmation");
          } catch (error) {
            await fetch(`${endpoint}/${imageId}`, { method: "DELETE" }).catch(() => undefined);
            throw error;
          }
        }
        const published = await publishCreatedMarketListing(id, locale);
        if (!published) throw new Error(locale === "de" ? "Der Entwurf wurde erstellt, aber nicht veröffentlicht. Bitte über den Link unten fortfahren." : "Qoralama yaratildi, ammo nashr qilinmadi. Quyidagi havola orqali davom eting.");
        router.push("/market/mine");
      } catch (error) {
        if (active) setUploadError(error instanceof Error ? error.message : "Upload failed");
      } finally { if (active) setWorking(false); }
    }
    void finish();
    return () => { active = false; };
  }, [state.createdId, files, locale, router]);
  const t = locale === "de" ? {
    type: "Anzeigenart", city: "Stadt", title: "Titel", description: "Beschreibung", price: "Preis in EUR", save: "Anzeige veröffentlichen", saving: "Wird gespeichert…", select: "Bitte auswählen", sell: "Verkaufen", buy: "Suche", giveaway: "Verschenken", note: "Speichern Sie zuerst den Entwurf. Danach können Sie bis zu fünf Bilder hochladen und die Anzeige veröffentlichen.",
  } : {
    type: "E’lon turi", city: "Shahar", title: "Sarlavha", description: "Tavsif", price: "Narx (EUR)", save: "E’lonni joylashtirish", saving: "Saqlanmoqda…", select: "Tanlang", sell: "Sotaman", buy: "Sotib olaman", giveaway: "Bepul beraman", note: "Avval qoralamani saqlang. Keyingi bosqichda 5 tagacha rasm yuklab, e’lonni nashr qilishingiz mumkin.",
  };
  return <form action={action} className={styles.form} noValidate>
    <input type="hidden" name="flow" value="inline" />
    <input type="hidden" name="locale" value={locale} />
    {state.error && <p id="market-form-error" tabIndex={-1} role="alert" className="rounded-xl border border-red-300 p-3 text-red-700 dark:text-red-300">{state.error}</p>}
    <div className={styles.fields}>
    <fieldset className="space-y-2" disabled={pending || working}>
      <legend className="font-semibold">{t.type}</legend>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {([{value: "sell", label: t.sell, Icon: Tag}, {value: "buy", label: t.buy, Icon: ShoppingBag}, {value: "giveaway", label: t.giveaway, Icon: Gift}]).map(({value, label, Icon}, i) => <label key={value} className={styles.typeChoice}>
          <input id={i === 0 ? "market-type" : `market-type-${value}`} type="radio" name="listingType" value={value} defaultChecked={state.values.listingType === value} onChange={() => updatePreview("listingType", value)} required />
          <Icon aria-hidden="true" size={20} /><span>{label}</span>
        </label>)}
      </div>
    </fieldset>
    <div className="grid gap-4 sm:grid-cols-2">
      <FormDropdown key={`category-${state.revision}`} id="market-category" name="category" label={locale === "de" ? "Kategorie" : "Kategoriya"} initial={state.values.category} onValue={value => updatePreview("category", value)} options={marketCategories.map(value => ({value, label: marketCategoryLabels[locale][value]}))} disabled={pending || working} />
      <FormDropdown key={`language-${state.revision}`} id="market-language" name="contentLanguage" label={locale === "de" ? "Sprache der Anzeige" : "E’lon tili"} initial={state.values.contentLanguage} options={[{value:"uz",label:"Özbekça"},{value:"de",label:"Deutsch"}]} disabled={pending || working} />
    </div>
    <MarketCityCombobox initialId={state.values.locationId} onPreviewLocation={setPreviewCity} locale={locale} disabled={pending} />
    <h2 className={styles.section}>{locale === "de" ? "Bilder" : "Rasmlar"}</h2>
    <div className={styles.upload}>
      <label htmlFor="market-new-images" className={styles.uploadLabel}><ImagePlus aria-hidden="true" size={26} /><span>{locale === "de" ? "Bilder hinzufügen" : "Rasm qöşiş"}</span></label>
      <input id="market-new-images" type="file" multiple accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif" disabled={pending || working || Boolean(state.createdId)} onChange={event => {
        const next = Array.from(event.target.files ?? []);
        const additions = next.filter(file => !files.some(existing =>
          existing.name === file.name && existing.size === file.size && existing.lastModified === file.lastModified
        ));
        if (files.length + additions.length > 5 || next.some(file => !(MARKET_ALLOWED_TYPES.has(file.type) || /\.(heic|heif)$/i.test(file.name)) || file.size < 1 || file.size > MARKET_ORIGINAL_MAX_BYTES)) {
          setUploadError(locale === "de" ? "Maximal 5 Bilder, JPEG/PNG/WebP/HEIC, je 30 MiB." : "5 tagacha JPG/PNG/WebP/HEIC rasm, har biri 30 MiB gacha.");
          event.target.value = ""; return;
        }
        setUploadError("");
        const urls = additions.map(file => URL.createObjectURL(file));
        previewUrls.current = [...previewUrls.current, ...urls];
        setPreviews(previewUrls.current);
        setFiles(previous => [...previous, ...additions]);
        event.target.value = "";
      }} className={styles.fileInput} />
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">JPG, PNG, WebP, HEIC · {files.length}/5 {locale === "de" ? "Bilder ausgewählt" : "rasm tanlandi"} · 30 MiB</p>
    </div>
    {previews.length > 0 && <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">{previews.map((src, i) =>
      <div key={src} className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-[var(--uzde-home-border,#292e36)]">
        <Image src={src} alt={`${locale === "de" ? "Bild" : "Rasm"} ${i + 1}`} width={160} height={160} unoptimized className="aspect-square w-full object-cover" />
        <p className="truncate px-2 py-1 text-xs">{files[i]?.name}</p>
        {!pending && !working && !state.createdId && <button
          type="button"
          aria-label={locale === "de" ? `Bild ${i + 1} entfernen` : `${i + 1}-rasmni o‘chirish`}
          title={locale === "de" ? "Bild entfernen" : "Rasmni o‘chirish"}
          className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/85 text-xl font-bold text-white shadow-sm hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          onClick={() => {
            URL.revokeObjectURL(src);
            previewUrls.current = previewUrls.current.filter(url => url !== src);
            setPreviews(previewUrls.current);
            setFiles(previous => previous.filter((_, index) => index !== i));
            setUploadError("");
          }}
        >×</button>}
      </div>
    )}</div>}
    {progress && <p role="status">{locale === "de" ? "Bild wird verarbeitet" : "Rasm qayta ishlanmoqda"}: {progress}</p>}
    {uploadError && <p role="alert" className="text-red-700 dark:text-red-300">{uploadError} {state.createdId && <a className="underline" href={`/market/${state.createdId}/edit`}>{locale === "de" ? "Entwurf bearbeiten und fortsetzen" : "Qoralamani tahrirlab davom etish"}</a>}</p>}
    <h2 className={styles.section}>{locale === "de" ? "Anzeigendetails" : "E’lon ma’lumotlari"}</h2>
    <div><label htmlFor="market-title" className="mb-2 block font-semibold">{t.title}</label><input id="market-title" name="title" defaultValue={state.values.title} onChange={event => updatePreview("title", event.target.value)} required disabled={pending} className={control} /></div>
    <div><label htmlFor="market-description" className="mb-2 block font-semibold">{t.description}</label><textarea id="market-description" name="description" defaultValue={state.values.description} onChange={event => updatePreview("description", event.target.value)} minLength={20} maxLength={10000} rows={5} required disabled={pending} className={control} /></div>
    <div className="grid gap-4 sm:grid-cols-2">
    <div><label htmlFor="market-price" className="mb-2 block font-semibold">{t.price}</label><input id="market-price" name="priceAmount" defaultValue={state.values.priceAmount} onChange={event => updatePreview("priceAmount", event.target.value)} inputMode="decimal" placeholder="9,99" disabled={pending} aria-describedby="market-price-help" className={control} /><p id="market-price-help" className="mt-1 text-sm text-slate-600 dark:text-slate-300">{locale === "de" ? "Zum Beispiel 9,99 oder 999. Komma für Cent, Punkt nur für Tausender." : "Masalan: 9,99 yoki 999. Ti­yin uchun vergul, nuqta faqat minglik uchun."}</p>{state.errorField === "market-price" && <p role="alert" className="mt-1 text-sm text-red-700 dark:text-red-300">{state.error}</p>}</div>
    <fieldset id="market-price-type" className="space-y-2"><legend className="font-semibold">{locale === "de" ? "Preisart" : "Narx turi"}</legend><div className="flex flex-wrap gap-4"><label><input type="radio" name="priceType" value="fixed" defaultChecked={state.values.priceType !== "negotiable"} onChange={() => updatePreview("priceType", "fixed")} /> {locale === "de" ? "Festpreis" : "Qat’iy narx"}</label><label><input type="radio" name="priceType" value="negotiable" defaultChecked={state.values.priceType === "negotiable"} onChange={() => updatePreview("priceType", "negotiable")} /> {locale === "de" ? "VB (verhandelbar)" : "Kelişiladi"}</label></div></fieldset>
    </div>
    <details className="rounded-xl border border-slate-200 p-4 dark:border-[var(--uzde-home-border,#292e36)]">
      <summary className="cursor-pointer font-semibold">
        {locale === "de" ? "Weitere Kontaktmöglichkeiten (optional)" : "Qo‘shimcha bog‘lanish usullari (ixtiyoriy)"}
      </summary>
      <p className="mt-3 mb-4 text-sm text-slate-600 dark:text-slate-300">
        {locale === "de"
          ? "Interessenten können Sie direkt über die Nachrichtenfunktion der Plattform kontaktieren. Telegram, WhatsApp, Telefon und E-Mail sind freiwillig."
          : "Xaridorlar sizga platformaning xabarlar tizimi orqali yozishi mumkin. Telegram, WhatsApp, telefon va email kiritish ixtiyoriy."}
      </p>
      <MarketContactFields locale={locale} values={state.values} disabled={pending} optional />
    </details>
    <p role="status" aria-live="polite">{pending ? (locale === "de" ? "Anzeige wird geprüft…" : "E’lon tekshirilmoqda…") : working ? (locale === "de" ? "Bilder werden hochgeladen und Anzeige veröffentlicht…" : "Rasmlar yuklanmoqda va e’lon joylashtirilmoqda…") : null}</p>
    <button disabled={pending || working || Boolean(state.createdId)} className="min-h-12 rounded-xl bg-emerald-700 px-6 font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50">{pending ? t.saving : t.save}</button>
    </div>
    <MarketFormPreview locale={locale} preview={preview} city={previewCity} imageUrl={previews[0]} />
  </form>;
}
