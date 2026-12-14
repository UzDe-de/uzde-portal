import Image from "next/image";
import { ImagePlus } from "lucide-react";
import { marketCategories, marketCategoryLabels } from "@/lib/market/market-category";
import type { MarketFormValues } from "@/app/market/new/actions";
import styles from "./CreateMarketForm.module.css";
export default function MarketFormPreview({ locale, preview, city, imageUrl }: { locale: "uz" | "de"; preview: MarketFormValues; city: string; imageUrl?: string }) {
  const t = locale === "de" ? {sell:"Verkaufen",buy:"Suche",giveaway:"Verschenken",title:"Titel",description:"Beschreibung",city:"Stadt"} : {sell:"Sotaman",buy:"Sotib olaman",giveaway:"Bepul beraman",title:"Sarlavha",description:"Tavsif",city:"Şahar"};
  return <aside className={styles.preview} aria-label={locale === "de" ? "Anzeigenvorschau" : "E’lon körinişi"}>
      <h2 className="text-xl font-semibold">{locale === "de" ? "Live-Vorschau" : "Jonli köriniş"}</h2>
      <p className="text-sm text-[var(--text-secondary)]">{locale === "de" ? "So könnte Ihre Anzeige aussehen." : "E’loningiz qanday körinişini kuzating."}</p>
      <div className={styles.previewCard}>
        <div className={styles.previewImage}>{imageUrl ? <Image src={imageUrl} alt={locale === "de" ? "Vorschaubild" : "E’lon rasmi"} fill unoptimized className="object-contain" /> : <ImagePlus size={40} aria-hidden="true" />}</div>
        <div className={styles.previewBody}>
          <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">{marketCategories.find(value => value === preview.category) ? marketCategoryLabels[locale][marketCategories.find(value => value === preview.category)!] : ""} {preview.listingType ? `· ${preview.listingType === "sell" ? t.sell : preview.listingType === "buy" ? t.buy : t.giveaway}` : ""}</p>
          <p className="text-2xl font-semibold">{preview.listingType === "giveaway" ? (locale === "de" ? "Kostenlos" : "Bepul") : preview.priceAmount.trim() ? `${preview.priceAmount.replace(/,00$/, "")} €${preview.priceType === "negotiable" ? (locale === "de" ? " VB" : " · Kelişiladi") : ""}` : "— €"}</p>
          <h3 className="text-xl font-semibold break-words">{preview.title || t.title}</h3>
          <p className="whitespace-pre-wrap break-words text-sm text-[var(--text-secondary)]">{preview.description || t.description}</p>
          <p className="text-sm text-[var(--text-secondary)]">{city || t.city}</p>
        </div>
      </div>
    </aside>;
}
