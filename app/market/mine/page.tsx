import { marketPublicKey } from "@/lib/market/market-public-key";
import Image from "next/image";
import { ArrowLeft, Plus, Pencil, MoreHorizontal, Eye, MessageCircle, ImageIcon, MapPin, Trash2, Bookmark } from "lucide-react";
import { formatMarketPrice } from "@/lib/market/market-display";
import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Link } from "@/i18n/navigation";
import { requirePublicUser } from "@/lib/auth/user";
import { getOwnMarketListings } from "@/lib/market/market-contribution-repository";
import { changeMarketStatusAction, removeMarketListingAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Market | My listings", robots: { index: false, follow: false } };

export default async function MyMarketPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const context = await requirePublicUser(locale, "/market/mine");
  const listings = await getOwnMarketListings(context.user.id);
  const t = locale === "de" ? {
    heading: "Meine Anzeigen", back: "Zum Marktplatz", total: "Anzeigen insgesamt", create: "Neue Anzeige", empty: "Sie haben noch keine Anzeigen.",
    publish: "Veröffentlichen", reserve: "Reservieren", reactivate: "Wieder aktivieren", view: "Anzeige ansehen", edit: "Bearbeiten", remove: "Entfernen", confirmRemove: "Anzeige wirklich entfernen?", confirmYes: "Ja, entfernen", cancel: "Abbrechen",
    draft: "Entwurf", published: "Veröffentlicht", reserved: "Reserviert", closed: "Geschlossen", hidden: "Ausgeblendet", removed: "Entfernt",
  } : {
    heading: "Mening e’lonlarim", back: "Marketga qaytiş", total: "Jami e’lonlar", create: "Yangi e’lon", empty: "Hozircha e’lonlaringiz yöq.",
    publish: "Naşr qiliş", reserve: "Band qiliş", reactivate: "Qayta faollaştiriş", view: "E’lonni köriş", edit: "Tahrirlaş", remove: "Öçiriş", confirmRemove: "E’lonni rostdan ham öçirmoqçimisiz?", confirmYes: "Ha, öçiriş", cancel: "Bekor qiliş",
    draft: "Qoralama", published: "Naşr qilingan", reserved: "Band qilingan", closed: "Yopilgan", hidden: "Yaşirilgan", removed: "Öçirilgan",
  };
  const de = locale === "de";
  const requested = (await searchParams).status;
  const filter = requested === "published" || requested === "reserved" || requested === "expired" ? requested : "all";
  const state = (item: (typeof listings)[number]) => item.expired ? "expired" : item.status;
  const tabs = [{ id: "all", label: de ? "Alle" : "Barçasi", count: listings.length },
    { id: "published", label: de ? "Aktiv" : "Faol", count: listings.filter(i => state(i) === "published").length },
    { id: "reserved", label: de ? "Reserviert" : "Band", count: listings.filter(i => state(i) === "reserved").length },
    { id: "expired", label: de ? "Abgelaufen" : "Muddati tugagan", count: listings.filter(i => i.expired).length }];
  const visible = listings.filter(i => filter === "all" || state(i) === filter);
  const iconButton = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-slate-200 hover:bg-slate-100 dark:border-[var(--uzde-home-border,#292e36)] dark:hover:bg-[#252a31]";
  return <div className="min-h-screen bg-slate-50 text-slate-950 dark:bg-[var(--uzde-home-surface,#111419)] dark:text-white">
    <Header />
    <main data-market-theme className="mx-auto w-full max-w-[var(--uzde-layout-width,2560px)] px-4 pb-28 pt-[calc(var(--header-height)+12px)] sm:pt-32 sm:px-8 lg:px-12">
      <Link href="/market" className="inline-flex items-center gap-2 text-sm font-medium hover:underline"><ArrowLeft size={16}/>{t.back}</Link>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 sm:mt-6 sm:gap-4">
        <div><h1 className="text-2xl font-semibold tracking-tight sm:text-4xl">{t.heading}</h1><p className="mt-1 sm:mt-2 text-sm text-slate-600 dark:text-slate-300">{t.total}: {listings.length}</p></div>
        <Link href="/market/new" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-3 text-sm sm:px-5 sm:text-base font-semibold !text-white hover:bg-emerald-800"><Plus size={18}/>{t.create}</Link>
      </div>
      <nav aria-label={de ? "Anzeigen filtern" : "E’lonlarni saralaş"} className="mt-4 flex min-w-0 flex-nowrap gap-1 overflow-x-auto overscroll-x-contain border-b border-slate-200 pb-2 sm:mt-6 sm:flex-wrap sm:gap-2 sm:overflow-visible sm:pb-3 dark:border-[var(--uzde-home-border,#292e36)]">
        {tabs.map(tab => <Link key={tab.id} href={tab.id === "all" ? "/market/mine" : `/market/mine?status=${tab.id}`} aria-current={filter === tab.id ? "page" : undefined} className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-sm font-medium sm:gap-2 sm:px-4 ${filter === tab.id ? "bg-emerald-100 !text-emerald-900 dark:bg-emerald-900 dark:!text-white" : "hover:bg-slate-100 dark:hover:bg-[#252a31]"}`}>{tab.label}<span className="tabular-nums">{tab.count}</span></Link>)}
      </nav>
      {visible.length === 0 ? <p className="mt-5 rounded-xl border border-slate-200 p-6 dark:border-[var(--uzde-home-border,#292e36)]">{listings.length === 0 ? t.empty : de ? "Keine Anzeigen in diesem Status." : "Bu holatda e’lonlar yöq."}</p> :
        <ul className="mt-3 grid gap-2 sm:mt-5 sm:gap-3 xl:grid-cols-2 2xl:gap-4">{visible.map(item => {
          const canView = !item.expired && (item.status === "published" || item.status === "reserved");
          const canEdit = item.status === "draft" || item.status === "published";
          const canRemove = canEdit || item.status === "reserved" || item.status === "closed";
          const content = <><div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:size-28 dark:bg-[#252a31]">
            {item.coverImageId ? <Image unoptimized fill sizes="(max-width: 639px) 64px, 112px" src={`/api/market/images/${item.coverImageId}`} alt="" className="object-cover"/> : <span className="absolute inset-0 grid place-items-center text-slate-400"><ImageIcon size={26}/></span>}
          </div><div className="min-w-0 flex-1 space-y-1">
            <span className={`inline-block rounded-md px-2 py-0.5 text-xs font-medium ${item.expired ? "bg-amber-100 text-amber-900" : item.status === "published" ? "bg-emerald-100 text-emerald-900" : item.status === "reserved" ? "bg-amber-100 text-amber-900" : "bg-slate-100 text-slate-700 dark:bg-[#252a31] dark:text-slate-200"}`}>{item.expired ? (de ? "Abgelaufen" : "Muddati tugagan") : item.status === "published" ? (de ? "Aktiv" : "Faol") : t[item.status]}</span>
            <h2 className="line-clamp-2 break-words text-sm font-semibold sm:text-base">{item.title}</h2>
            <p className="text-base font-semibold">{formatMarketPrice(item, locale)}</p>
            <p className="flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300"><MapPin size={14}/>{item.cityName}</p>
            <div className="hidden sm:flex flex-wrap gap-3 text-xs text-slate-600 dark:text-slate-300"><span className="inline-flex items-center gap-1" aria-label={`${de ? "Aufrufe" : "Körişlar"}: ${item.viewCount}`}><Eye size={15}/>{item.viewCount}</span><span className="inline-flex items-center gap-1" aria-label={`${de ? "Chats" : "Suhbatlar"}: ${item.conversationCount}`}><MessageCircle size={15}/>{item.conversationCount}</span></div>
          </div></>;
          return <li key={item.id} className="grid min-w-0 grid-cols-[64px_minmax(0,1fr)_auto] gap-x-2 gap-y-1 rounded-xl border border-slate-200 bg-white p-3 sm:flex sm:flex-row sm:items-start sm:gap-3 sm:p-4 dark:border-[var(--uzde-home-border,#292e36)] dark:bg-[var(--uzde-home-card,#191d23)]">
            {canView || canEdit ? <Link href={canView ? `/market/${marketPublicKey(item)}` : `/market/${item.id}/edit`} className="col-span-3 flex min-w-0 flex-1 gap-2 sm:gap-3 rounded-lg hover:opacity-80">{content}</Link> : <div className="col-span-3 flex min-w-0 flex-1 gap-2 sm:gap-3">{content}</div>}
            <div className="col-start-2 flex min-w-0 flex-wrap items-center gap-2 sm:hidden text-xs text-slate-600 dark:text-slate-300"><span className="inline-flex items-center gap-1" aria-label={`${de ? "Aufrufe" : "Körişlar"}: ${item.viewCount}`}><Eye size={15}/>{item.viewCount}</span><span className="inline-flex items-center gap-1" aria-label={`${de ? "Chats" : "Suhbatlar"}: ${item.conversationCount}`}><MessageCircle size={15}/>{item.conversationCount}</span></div>
            <div className="col-start-3 flex shrink-0 flex-row justify-end gap-1 empty:hidden sm:flex-col sm:gap-2">
              {canEdit && <Link href={`/market/${item.id}/edit`} aria-label={t.edit} title={t.edit} className={iconButton}><Pencil size={17}/></Link>}
              {canRemove && <details className="relative group"><summary aria-label={de ? "Weitere Aktionen" : "Boşqa amallar"} className={`${iconButton} cursor-pointer list-none marker:hidden [&::-webkit-details-marker]:hidden`}><MoreHorizontal size={20}/></summary>
                <div className="absolute right-0 z-20 mt-2 w-56 max-w-[75vw] rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-[var(--uzde-home-border,#292e36)] dark:bg-[var(--uzde-home-card,#191d23)]">
                  {(canEdit || item.status === "reserved") && <form action={changeMarketStatusAction}><input type="hidden" name="listingId" value={item.id}/><input type="hidden" name="operation" value={item.expired ? "renew" : item.status === "draft" ? "publish" : item.status === "published" ? "reserve" : "reactivate"}/><button className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-sm hover:bg-slate-100 dark:hover:bg-[#252a31]"><Bookmark size={16}/>{item.expired ? t.reactivate : item.status === "draft" ? t.publish : item.status === "published" ? t.reserve : t.reactivate}</button></form>}
                  <details><summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg px-3 text-sm text-red-600 marker:hidden dark:text-red-400"><Trash2 size={16}/>{t.remove}</summary><div className="p-2"><p className="mb-2 text-xs">{t.confirmRemove}</p><form action={removeMarketListingAction}><input type="hidden" name="listingId" value={item.id}/><button className="min-h-11 w-full rounded-lg bg-red-700 px-2 text-sm !text-white">{t.confirmYes}</button></form></div></details>
                </div></details>}
            </div>
          </li>;
        })}</ul>}
    </main><Footer />
  </div>;
}
