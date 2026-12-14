"use client";
import { useSyncExternalStore, useState } from "react";
import { Heart } from "lucide-react";
const key = "vatandosh-market-favorites-v1";
const event = "vatandosh-market-favorites-changed";
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(event, callback);
  return () => { window.removeEventListener("storage", callback); window.removeEventListener(event, callback); };
}
function snapshot() { try { return window.localStorage.getItem(key) ?? "[]"; } catch { return "[]"; } }
function serverSnapshot() { return "[]"; }
function parse(value: string): string[] { try { const data: unknown = JSON.parse(value); return Array.isArray(data) ? data.filter((id): id is string => typeof id === "string") : []; } catch { return []; } }
export default function MarketFavoriteButton({ listingId, locale }: { listingId: string; locale: "uz" | "de" }) {
  const saved = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const selected = parse(saved).includes(listingId);
  const [error, setError] = useState(false);
  const de = locale === "de";
  function toggle() {
    try { const next = new Set(parse(window.localStorage.getItem(key) ?? "[]")); if (next.has(listingId)) next.delete(listingId); else next.add(listingId); window.localStorage.setItem(key, JSON.stringify([...next])); window.dispatchEvent(new Event(event)); setError(false); } catch { setError(true); }
  }
  return <div><button type="button" aria-pressed={selected} aria-label={selected ? (de ? "Aus Merkliste entfernen" : "Sevimlilardan olib taşlaş") : (de ? "Zur Merkliste hinzufügen" : "Sevimlilarga qöşiş")} onClick={toggle} className="flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-[10px] border border-[var(--border-strong)] px-3 py-2 font-semibold hover:bg-black/5 dark:hover:bg-white/5"><Heart size={19} aria-hidden="true" fill={selected ? "currentColor" : "none"} /></button>{error && <p role="alert" className="mt-2 text-sm text-red-600">{de ? "Speichern nicht möglich." : "Saqlab bölmadi."}</p>}</div>;
}
