"use client";
import FormDropdown from "./MarketFormDropdown";
import MarketFormPreview from "./MarketFormPreview";
import { marketCategories, marketCategoryLabels } from "@/lib/market/market-category";
import { Tag, ShoppingBag, Gift } from "lucide-react";
import styles from "./CreateMarketForm.module.css";

import { useActionState, useState } from "react";
import MarketImageManager from "@/components/market/MarketImageManager";
import MarketContactFields from "@/components/market/MarketContactFields";
import MarketCityCombobox from "@/components/market/MarketCityCombobox";
import { editMarketAction, type EditMarketState } from "@/app/market/[slug]/edit/actions";
import type { EditableMarketListing } from "@/lib/market/market-contribution-repository";
const control = "min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-950 focus-visible:outline-2 focus-visible:outline-emerald-600 dark:border-[var(--uzde-home-border,#292e36)] dark:bg-[var(--uzde-home-card,#191d23)] dark:text-white";
export default function EditMarketForm({ locale, listing, initialImages }: { locale: "uz" | "de"; listing: EditableMarketListing; initialImages: { id: string; status: "pending" | "ready"; position: number }[] }) {
  const initial: EditMarketState = { error: null, revision: 0, values: {
    listingType: listing.listingType, category: listing.category, locationId: listing.locationId, title: listing.title,
    description: listing.description, priceAmount: listing.priceAmount.replace(".", ",").replace(/,00$/, ""), priceType: listing.priceType,
    contentLanguage: listing.contentLanguage,
    telegram: listing.telegram, whatsapp: listing.whatsapp, phone: listing.phone, email: listing.email,
  }};
  const [state, action, pending] = useActionState(editMarketAction, initial);
  const [preview, setPreview] = useState(initial.values);
  const [previewCity, setPreviewCity] = useState("");
  const [cover, setCover] = useState(initialImages.find(image => image.status === "ready")?.id);
  const [previousValues, setPreviousValues] = useState(state.values);
  if (previousValues !== state.values) {
    setPreviousValues(state.values);
    setPreview(state.values);
  }
  function updatePreview<K extends keyof EditMarketState["values"]>(key: K, value: EditMarketState["values"][K]) {
    setPreview(previous => ({ ...previous, [key]: value }));
  }
  const t = locale === "de" ? {
    type: "Anzeigenart", city: "Stadt", title: "Titel", description: "Beschreibung", price: "Preis in EUR", save: "Anzeige veröffentlichen", saving: "Wird gespeichert…", select: "Bitte auswählen", sell: "Verkaufen", buy: "Suche", giveaway: "Verschenken", note: "Speichern Sie zuerst den Entwurf. Danach können Sie bis zu fünf Bilder hochladen und die Anzeige veröffentlichen.",
  } : {
    type: "E’lon turi", city: "Shahar", title: "Sarlavha", description: "Tavsif", price: "Narx (EUR)", save: "E’lonni joylashtirish", saving: "Saqlanmoqda…", select: "Tanlang", sell: "Sotaman", buy: "Sotib olaman", giveaway: "Bepul beraman", note: "Avval qoralamani saqlang. Keyingi bosqichda 5 tagacha rasm yuklab, e’lonni nashr qilishingiz mumkin.",
  };
  return <form action={action} className={styles.form} noValidate aria-busy={pending}>
    <input type="hidden" name="locale" value={locale} /><input type="hidden" name="listingId" value={listing.id} />
    <div className={styles.fields}>
    {state.error && <p role="alert" className="rounded-xl border border-red-300 p-3 text-red-700 dark:text-red-300">{state.error}</p>}
    <div key={state.revision} className={styles.fields}>
    <fieldset className="space-y-2" disabled={pending}>
      <legend className="font-semibold">{t.type}</legend>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {([{value: "sell", label: t.sell, Icon: Tag}, {value: "buy", label: t.buy, Icon: ShoppingBag}, {value: "giveaway", label: t.giveaway, Icon: Gift}]).map(({value, label, Icon}, i) => <label key={value} className={styles.typeChoice}>
          <input id={i === 0 ? "market-type" : `market-type-${value}`} type="radio" name="listingType" value={value} defaultChecked={state.values.listingType === value} onChange={() => updatePreview("listingType", value)} required />
          <Icon aria-hidden="true" size={20} /><span>{label}</span>
        </label>)}
      </div>
    </fieldset>
    <div className="grid gap-4 sm:grid-cols-2">
      <FormDropdown key={`category-${state.revision}`} id="market-category" name="category" label={locale === "de" ? "Kategorie" : "Kategoriya"} initial={state.values.category} onValue={value => updatePreview("category", value)} options={marketCategories.map(value => ({value, label: marketCategoryLabels[locale][value]}))} disabled={pending} />
      <FormDropdown key={`language-${state.revision}`} id="market-language" name="contentLanguage" label={locale === "de" ? "Sprache der Anzeige" : "E’lon tili"} initial={state.values.contentLanguage} options={[{value:"uz",label:"Özbekça"},{value:"de",label:"Deutsch"}]} disabled={pending} />
    </div>
    <MarketCityCombobox initialId={state.values.locationId} onPreviewLocation={setPreviewCity} locale={locale} disabled={pending} />
    </div>
    <MarketImageManager locale={locale} listingId={listing.id} initialImages={initialImages} onCoverChange={setCover} />
    <div key={`details-${state.revision}`} className={styles.fields}>
    <h2 className={styles.section}>{locale === "de" ? "Anzeigendetails" : "E’lon ma’lumotlari"}</h2>
    <div><label htmlFor="market-title" className="mb-2 block font-semibold">{t.title}</label><input id="market-title" name="title" defaultValue={state.values.title} onChange={event => updatePreview("title", event.target.value)} required disabled={pending} className={control} /></div>
    <div><label htmlFor="market-description" className="mb-2 block font-semibold">{t.description}</label><textarea id="market-description" name="description" defaultValue={state.values.description} onChange={event => updatePreview("description", event.target.value)} minLength={20} maxLength={10000} rows={5} required disabled={pending} className={control} /></div>
    <div className="grid gap-4 sm:grid-cols-2">
    <div><label htmlFor="market-price" className="mb-2 block font-semibold">{t.price}</label><input id="market-price" name="priceAmount" defaultValue={state.values.priceAmount} onChange={event => updatePreview("priceAmount", event.target.value)} inputMode="decimal" placeholder="9,99" disabled={pending} aria-describedby="market-price-help" className={control} /><p id="market-price-help" className="mt-1 text-sm text-slate-600 dark:text-slate-300">{locale === "de" ? "Zum Beispiel 9,99 oder 999. Komma für Cent, Punkt nur für Tausender." : "Masalan: 9,99 yoki 999. Ti­yin uchun vergul, nuqta faqat minglik uchun."}</p></div>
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
    <p role="status" aria-live="polite">{pending ? (locale === "de" ? "Änderungen werden gespeichert…" : "Özgarişlar saqlanmoqda…") : null}</p>
    <button disabled={pending} className="min-h-12 rounded-xl bg-emerald-700 px-6 font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50">{pending ? t.saving : locale === "de" ? "Änderungen speichern" : "Özgarişlarni saqlaş"}</button>
    </div>
    </div>
    <MarketFormPreview locale={locale} preview={preview} city={previewCity} imageUrl={cover ? `/api/market/images/${cover}` : undefined} />
  </form>;
}
