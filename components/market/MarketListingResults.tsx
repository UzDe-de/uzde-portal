"use client";

import { marketPublicKey } from "@/lib/market/market-public-key";
import Image from "next/image";
import FilterDropdown from "@/components/shared/FilterDropdown";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import { formatMarketPrice } from "@/lib/market/market-display";
import type { MarketListingSort, MarketListingType, MarketListingWithCover } from "@/lib/market/market-repository";
import type { MarketCategory } from "@/lib/market/market-category";

type Locale = "uz" | "de";
type Props = {
  listings: ReadonlyArray<MarketListingWithCover>;
  locale: Locale;
  total: number;
  resultsLabel: string;
  openLabel: string;
  freeLabel: string;
  priceLabel: string;
  typeLabels: Record<MarketListingType, string>;
  categoryLabels: Record<MarketCategory, string>;
  initialSort: MarketListingSort;
};

const favoritesKey = "vatandosh-market-favorites-v1";
const changeEvent = "vatandosh-market-favorites-changed";
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(changeEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(changeEvent, callback);
  };
}
function getSnapshot() { return window.localStorage.getItem(favoritesKey) ?? "[]"; }
function getServerSnapshot() { return "[]"; }
function Icon({ name, filled = false }: { name: "heart" | "grid" | "list" | "pin" | "tag" | "eye" | "star" | "arrow"; filled?: boolean }) {
  const paths = {
    heart: <path d="M20.8 8.5c0 4.3-8.8 10.2-8.8 10.2S3.2 12.8 3.2 8.5a4.8 4.8 0 0 1 8.8-2.6 4.8 4.8 0 0 1 8.8 2.6Z" />,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    list: <><path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h1M3 12h1M3 18h1"/></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    tag: <><path d="M3 4h9l9 9-8 8-10-10V4Z"/><circle cx="8" cy="9" r="1"/></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,
    star: <path d="m12 2 3.1 6.3 7 .9-5.1 5 .9 7-5.9-3.3-5.9 3.3.9-7-5.1-5 7-.9L12 2Z"/>,
    arrow: <><path d="M4 12h16m-7-7 7 7-7 7"/></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5 shrink-0">{paths[name]}</svg>;
}
export default function MarketListingResults({ listings, locale, total, resultsLabel, typeLabels, categoryLabels, initialSort }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [view, setView] = useState<"grid" | "list">("grid");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const saved = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const favorites = useMemo(() => {
    try {
      const values: unknown = JSON.parse(saved);
      return new Set(Array.isArray(values) ? values.filter((value): value is string => typeof value === "string") : []);
    } catch { return new Set<string>(); }
  }, [saved]);
  const visible = onlyFavorites ? listings.filter(item => favorites.has(item.id)) : listings;
  function toggleFavorite(id: string) {
    const next = new Set(favorites);
    if (next.has(id)) next.delete(id); else next.add(id);
    try {
      window.localStorage.setItem(favoritesKey, JSON.stringify([...next]));
      window.dispatchEvent(new Event(changeEvent));
    } catch { /* Storage can be blocked by browser privacy settings. */ }
  }
  function setSort(value: MarketListingSort) {
    const next = new URLSearchParams(searchParams.toString());
    if (value === "newest") next.delete("sort"); else next.set("sort", value);
    next.delete("page");
    router.push(`${pathname}${next.size ? `?${next.toString()}` : ""}`);
  }
  const renderToolbar = (sortId: string) => (
      <div className="grid w-full grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-2 sm:flex sm:w-auto sm:flex-wrap">
        <button type="button" aria-label={locale === "de" ? "Merkliste" : "Sevimlilar"} aria-pressed={onlyFavorites} onClick={() => setOnlyFavorites(v => !v)}
          className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-0 sm:px-4 text-sm font-medium leading-none transition-colors dark:border-[var(--uzde-home-border,#292e36)] dark:bg-[var(--uzde-home-card,#191d23)] ${onlyFavorites ? "border-emerald-600 bg-emerald-50 text-emerald-800 dark:bg-emerald-900 dark:text-white" : ""}`}>
          <Icon name="heart" filled={onlyFavorites} /><span className="hidden sm:inline">{locale === "de" ? "Merkliste" : "Sevimlilar"}</span>
        </button>
        <div data-market-dropdown className="w-full min-w-0 sm:w-48 max-w-full [&>div>button]:rounded-full [&>div>button]:border [&>div>button]:border-slate-200 dark:[&>div>button]:border-[var(--uzde-home-border,#292e36)] [&_[role=listbox]]:left-auto [&_[role=listbox]]:right-0 [&_[role=listbox]]:min-w-0">
          <FilterDropdown<MarketListingSort>
            id={sortId}
            label={locale === "de" ? "Sortierung" : "Saralash"}
            compact
            value={initialSort}
            onChange={setSort}
            options={[
              { value: "newest", label: locale === "de" ? "Neueste zuerst" : "Eng yangilari" },
              { value: "oldest", label: locale === "de" ? "Älteste zuerst" : "Eng eskilari" },
              { value: "price_asc", label: locale === "de" ? "Preis aufsteigend" : "Narx: arzonidan" },
              { value: "price_desc", label: locale === "de" ? "Preis absteigend" : "Narx: qimmatidan" },
            ]}
          />
        </div>
        <div className="inline-flex overflow-hidden rounded-lg border border-slate-200 dark:border-[var(--uzde-home-border,#292e36)]">
          <button type="button" aria-label={locale === "de" ? "Kachelansicht" : "Kartochka ko‘rinishi"} aria-pressed={view === "grid"} onClick={() => setView("grid")} className={`flex min-h-11 min-w-11 items-center justify-center ${view === "grid" ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-800 dark:text-white" : ""}`}><Icon name="grid"/></button>
          <button type="button" aria-label={locale === "de" ? "Listenansicht" : "Ro‘yxat ko‘rinishi"} aria-pressed={view === "list"} onClick={() => setView("list")} className={`flex min-h-11 min-w-11 items-center justify-center ${view === "list" ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-800 dark:text-white" : ""}`}><Icon name="list"/></button>
        </div>
      </div>
  );
  return <>
    <div className="mt-5 sm:mt-8 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-slate-600 dark:text-slate-300">{total} {locale === "de" && total === 1 ? "Anzeige" : resultsLabel}</p>
      {renderToolbar("market-sort")}
    </div>
    {visible.length === 0 && <p className="mt-6 rounded-lg border border-slate-200 p-5 text-sm dark:border-[var(--uzde-home-border,#292e36)]">{locale === "de" ? "Keine gespeicherten Anzeigen auf dieser Seite." : "Ushbu sahifada saqlangan e’lonlar yo‘q."}</p>}
    <div className={view === "grid" ? "mt-4 grid grid-cols-2 gap-2 sm:gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 min-[1800px]:grid-cols-6 min-[2300px]:grid-cols-7" : "mt-4 flex flex-col gap-4"}>
      {visible.map(item => {
        const href = `/${locale}/market/${marketPublicKey(item)}`;
        const selected = favorites.has(item.id);
        return <article key={item.id} className={`group relative isolate flex min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white transition-colors hover:border-emerald-500 focus-within:border-emerald-600 dark:border-[var(--uzde-home-border,#292e36)] dark:bg-[var(--uzde-home-card,#191d23)] ${view === "grid" ? "flex-col" : "flex-row"}`}>
          <div className={`relative shrink-0 overflow-hidden bg-slate-100 dark:bg-[#252a31] ${view === "grid" ? "aspect-[4/3] w-full" : "aspect-square w-[34%] max-w-40 sm:max-w-48"}`}>
            {item.coverImageId ? <Image unoptimized fill sizes={view === "grid" ? "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 20vw" : "192px"} src={`/api/market/images/${item.coverImageId}`} alt={item.title} className="object-cover"/> : <span className="absolute inset-0 flex items-center justify-center p-2 text-center text-xs text-slate-500 dark:text-slate-300">{locale === "de" ? "Kein Bild" : "Rasm mavjud emas"}</span>}
            {item.status === "reserved" && <span className="absolute bottom-2 left-2 rounded-md bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-950">{locale === "de" ? "Reserviert" : "Band qilingan"}</span>}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1 p-2 sm:p-3">
            <p className="text-base font-bold leading-tight text-slate-950 dark:text-white sm:text-lg">{formatMarketPrice(item, locale)}</p>
            <h2 className="line-clamp-2 text-sm font-medium leading-snug text-slate-900 dark:text-slate-100"><a href={href} className="after:absolute after:inset-0 after:z-10 focus-visible:outline-2 focus-visible:outline-emerald-600">{item.title}</a></h2>
            <p className="line-clamp-1 text-xs text-emerald-700 dark:text-emerald-400">{typeLabels[item.listingType]} · {categoryLabels[item.category]}</p>
            {view === "list" && <p className="line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{item.description}</p>}
            <p className="mt-auto truncate pt-1 text-xs text-slate-600 dark:text-slate-300">{item.cityName}</p>
          </div>
          <button type="button" aria-label={selected ? (locale === "de" ? "Aus Merkliste entfernen" : "Sevimlilardan olib tashlaş") : (locale === "de" ? "Zur Merkliste hinzufügen" : "Sevimlilarga qöşiş")} aria-pressed={selected} onClick={() => toggleFavorite(item.id)}
            className={`absolute top-2 z-20 flex size-11 items-center justify-center rounded-full bg-white shadow-sm focus-visible:outline-2 focus-visible:outline-emerald-600 dark:bg-[var(--uzde-home-surface,#111419)] ${view === "grid" ? "right-2" : "left-2"} ${selected ? "text-rose-600" : "text-slate-800 dark:text-white"}`}><Icon name="heart" filled={selected}/></button>
        </article>;
      })}
    </div>
  </>;
}
