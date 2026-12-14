import { marketPublicKey } from "@/lib/market/market-public-key";
import { Eye, MessageCircle, MoreHorizontal, Pencil, Bookmark, Trash2, Layers } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { changeMarketStatusAction, removeMarketListingAction } from "@/app/market/mine/actions";
import ShareButton from "@/components/shared/ShareButton";
import type { MarketListing } from "@/lib/market/market-repository";

export default function MarketOwnerPanel({ item, locale, views, conversations, listingCount, published }: { item: MarketListing; locale: "uz" | "de"; views: number; conversations: number; listingCount: number; published: string }) {
  const de = locale === "de";
  const reserved = item.status === "reserved";
  const secondary = "flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-sm font-semibold hover:bg-black/5 dark:hover:bg-white/5";
  return <section className="space-y-4 rounded-xl border border-[var(--border)] bg-white p-5 dark:bg-[var(--uzde-home-card,#191d23)]" aria-label={de ? "Anzeige verwalten" : "E’lonni boshqariş"}>
    <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">{de ? "Meine Anzeige" : "Mening e’lonim"}</h2><span className={`rounded-md px-2 py-1 text-xs font-semibold ${reserved ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-900"}`}>{reserved ? (de ? "Reserviert" : "Band qilingan") : (de ? "Aktiv" : "Faol")}</span></div>
    <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-3 dark:bg-[var(--uzde-home-surface,#111419)]">
      <div className="flex flex-col items-center gap-1"><Eye size={18} aria-hidden="true"/><strong className="text-xl tabular-nums">{views}</strong><span className="text-xs">{de ? "Aufrufe" : "Körişlar"}</span></div>
      <div className="flex flex-col items-center gap-1"><MessageCircle size={18} aria-hidden="true"/><strong className="text-xl tabular-nums">{conversations}</strong><span className="text-xs">{de ? "Chats" : "Suhbatlar"}</span></div>
      <Link href="/market/mine" className="flex flex-col items-center gap-1 rounded-md hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" aria-label={de ? `Meine Anzeigen: ${listingCount}` : `Mening e’lonlarim: ${listingCount}`}><Layers size={18} aria-hidden="true"/><strong className="text-xl tabular-nums">{listingCount}</strong><span className="text-xs">{de ? "Anzeigen" : "E’lonlar"}</span></Link>
    </div>
    {!reserved && <Link href={`/market/${item.id}/edit`} className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 font-semibold !text-white hover:bg-emerald-800"><Pencil size={17} aria-hidden="true"/>{de ? "Anzeige bearbeiten" : "E’lonni tahrirlaş"}</Link>}
    <form action={changeMarketStatusAction}><input type="hidden" name="listingId" value={item.id}/><input type="hidden" name="operation" value={reserved ? "reactivate" : "reserve"}/><button className={secondary}><Bookmark size={17} aria-hidden="true"/>{reserved ? (de ? "Reservierung aufheben" : "Bandlovni bekor qiliş") : (de ? "Reservieren" : "Band qiliş")}</button></form>
    <Link href="/account/messages" className={secondary}><MessageCircle size={17} aria-hidden="true"/>{de ? "Nachrichten" : "Xabarlar"}</Link>
    <div className="flex items-start gap-2"><div className="min-w-0 flex-1 [&>div]:w-full [&>div>button]:w-full [&>div>button]:justify-center"><ShareButton locale={locale} title={item.title} shareUrl={`https://uzde.de/${locale}/market/${marketPublicKey(item)}`} variant="guide"/></div>
      <details className="relative"><summary className="flex size-11 cursor-pointer list-none items-center justify-center rounded-lg border border-[var(--border)] marker:hidden" aria-label={de ? "Weitere Aktionen" : "Boşqa amallar"}><MoreHorizontal aria-hidden="true"/></summary>
      <div className="absolute right-0 z-30 mt-2 w-64 max-w-[75vw] space-y-2 rounded-lg border border-[var(--border)] bg-white p-3 shadow-lg dark:bg-[var(--uzde-home-card,#191d23)]">
        <details><summary className="flex cursor-pointer list-none items-center gap-2 py-2 text-sm text-red-600 dark:text-red-400"><Trash2 size={17}/>{de ? "Anzeige entfernen" : "E’lonni öçiriş"}</summary><form action={removeMarketListingAction} className="space-y-2"><input type="hidden" name="listingId" value={item.id}/><p className="text-xs">{de ? "Anzeige wirklich entfernen?" : "E’lonni rostdan ham öçirasizmi?"}</p><button className="min-h-11 w-full rounded-lg bg-red-700 px-3 text-sm font-semibold text-white">{de ? "Ja, entfernen" : "Ha, öçiriş"}</button></form></details>
      </div></details></div>
    <p className="border-t border-[var(--border)] pt-3 text-xs text-slate-600 dark:text-slate-300">{de ? "Veröffentlicht am" : "Joylangan sana"}: {published}</p>
  </section>;
}
