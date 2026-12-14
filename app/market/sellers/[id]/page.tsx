import { marketPublicKey } from "@/lib/market/market-public-key";
import type { Metadata } from "next";
import { Inter_Tight } from "next/font/google";
const editorialFont = Inter_Tight({ subsets: ["latin", "latin-ext"], weight: "600", display: "swap" });
import { auth } from "@/auth";
import MarketSellerRatingForm from "@/components/market/MarketSellerRatingForm";
import { getMarketSellerRatingSummary, getMyMarketSellerRating } from "@/lib/market/market-seller-ratings";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Link } from "@/i18n/navigation";
import MarketDetailIcon from "@/components/market/MarketDetailIcon";
import PublicUserAvatar from "@/components/account/PublicUserAvatar";
import { getPublicMarketSeller, getPublicMarketSellerListings } from "@/lib/market/market-repository";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ page?: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const seller = await getPublicMarketSeller((await params).id);
  return { title: seller?.displayName ? `${seller.displayName} | UzDe Market` : "Market", robots: { index: false, follow: false } };
}
export default async function SellerMarketPage({ params, searchParams }: Props) {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const id = (await params).id;
  const seller = await getPublicMarketSeller(id);
  if (!seller) notFound();
  const session = await auth();
  const viewerId = session?.user?.role === "user" ? session.user.id : undefined;
  const [ratingSummary, myRating] = await Promise.all([
    getMarketSellerRatingSummary(id),
    viewerId && viewerId !== id ? getMyMarketSellerRating(id, viewerId) : Promise.resolve(null),
  ]);
  const requested = Number((await searchParams).page ?? 1);
  const totalPages = Math.max(1, Math.ceil(seller.total / 12));
  const page = Number.isSafeInteger(requested) ? Math.max(1, Math.min(requested, totalPages)) : 1;
  const listings = await getPublicMarketSellerListings(id, page);
  const name = seller.displayName ?? (locale === "de" ? "Privater Anbieter" : "UzDe. a’zosi");
  const joined = new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "uz-UZ", { day: "numeric", month: "long", year: "numeric" }).format(new Date(seller.joinedAt));
  return <div className="min-h-screen bg-[var(--uzde-editorial-bg)] text-[var(--text-primary)] dark:bg-[var(--uzde-home-surface,#111419)] dark:text-white"><Header />
    <main data-market-theme className="mx-auto w-full max-w-[var(--uzde-layout-width)] px-[clamp(16px,3.3vw,112px)] pb-6 lg:pb-28 pt-[calc(var(--header-height)+12px)] lg:pt-28">
      <Link href="/market" className="text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400">← {locale === "de" ? "Zum Marktplatz" : "Barça e’lonlar"}</Link>
      <section className="mt-4 grid gap-3 border-b border-[var(--border)] pb-4 lg:mt-6 lg:gap-4 lg:pb-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-center">
        <div className="flex min-w-0 items-center gap-4 sm:gap-6"><div className="shrink-0 [&>*]:!size-16 sm:[&>*]:!size-24"><PublicUserAvatar name={name} avatarUrl={seller.avatarUrl} size="lg" /></div>
          <div className="min-w-0"><h1 className={`${editorialFont.className} break-words text-2xl lg:text-[clamp(2rem,3vw,3.5rem)] font-semibold leading-[1.05]`}>{name}</h1><p className="mt-1 flex items-center gap-1.5 text-xs lg:mt-2 lg:gap-2 lg:text-sm text-slate-600 dark:text-slate-300"><MarketDetailIcon name="calendar" className="size-4 text-emerald-700" />{locale === "de" ? "Mitglied seit" : "Röyxatdan ötgan"}: {joined}</p></div></div>
        <dl className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-4 border-y border-[var(--border)] py-3 lg:py-4 sm:gap-6">
          <div><dt className="text-xs lg:text-sm text-[var(--text-secondary)]">{locale === "de" ? "Aktive Anzeigen" : "Faol e’lonlar"}</dt><dd className="mt-1 text-2xl lg:text-3xl font-semibold tabular-nums">{seller.total}</dd></div>
          <div><dt className="text-xs lg:text-sm text-[var(--text-secondary)]">{locale === "de" ? "Bewertung" : "Reyting"}</dt><dd className="mt-1">
            <div className="flex flex-wrap items-center gap-2">
              {ratingSummary.average !== null && <span className="text-2xl font-semibold tabular-nums">{ratingSummary.average.toFixed(1)} / 5</span>}
              <span aria-hidden="true" className="flex gap-0.5 text-base lg:text-xl leading-none">{[1, 2, 3, 4, 5].map(star => <span key={star} className={ratingSummary.average !== null && star <= Math.round(ratingSummary.average) ? "text-amber-500" : "text-slate-400 dark:text-slate-500"}>{ratingSummary.average !== null && star <= Math.round(ratingSummary.average) ? "★" : "☆"}</span>)}</span>
            </div>
            <p className="mt-1 text-xs lg:text-sm text-[var(--text-secondary)]">{ratingSummary.count === 0 ? (locale === "de" ? "Noch keine Bewertungen" : "Hali baholar yöq") : `${ratingSummary.count} ${locale === "de" ? "Bewertungen" : "ta baho"}`}</p>
          </dd></div>
        </dl>
        <div className="lg:col-span-2">{viewerId && viewerId !== id
          ? <MarketSellerRatingForm sellerId={id} initialRating={myRating} locale={locale} />
          : <p className="mt-0 text-xs lg:mt-2 lg:text-sm text-slate-500 dark:text-slate-400">{viewerId === id
              ? (locale === "de" ? "Sie können sich nicht selbst bewerten." : "Özingizga baho bera olmaysiz.")
              : (locale === "de" ? "Melden Sie sich an, um den Anbieter zu bewerten." : "Baholaş uçun tizimga kiring.")}</p>}</div>
      </section>
      <h2 className="mt-5 text-lg font-semibold tracking-tight lg:mt-7 lg:text-3xl">{locale === "de" ? "Anzeigen" : "E’lonlar"}</h2>
      {listings.length === 0 && <p className="mt-5 text-xs lg:text-sm text-[var(--text-secondary)]">{locale === "de" ? "Keine aktiven Anzeigen." : "Hozirça faol e’lonlar yöq."}</p>}
      <div className="mt-3 grid items-start gap-2 lg:mt-4 lg:gap-3 lg:grid-cols-2">
        {listings.map(item => <Link key={item.id} href={`/market/${marketPublicKey(item)}`} className="group flex min-w-0 items-center gap-3 rounded-[10px] border border-[var(--border)] p-2.5 lg:rounded-lg lg:p-3 transition-colors hover:border-emerald-600 focus-visible:outline-2 focus-visible:outline-emerald-600 sm:gap-4">
          {item.coverImageId && <div className="relative size-[76px] shrink-0 overflow-hidden rounded-md sm:size-28 bg-slate-100 dark:bg-[#252a31]"><Image unoptimized fill sizes="(max-width: 639px) 76px, 112px" src={`/api/market/images/${item.coverImageId}`} alt="" className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.025]" /></div>}
          <div className="min-w-0 flex-1"><h3 className="line-clamp-2 break-words text-sm font-semibold lg:text-lg group-hover:text-emerald-700 dark:group-hover:text-emerald-400">{item.title}</h3><p className="mt-1 lg:mt-2 font-semibold text-emerald-700 dark:text-emerald-400">{item.listingType === "giveaway" ? (locale === "de" ? "Kostenlos" : "Bepul") : item.priceAmount === null ? (locale === "de" ? "Preis auf Anfrage" : "Narx kelişiladi") : new Intl.NumberFormat(locale === "de" ? "de-DE" : "uz-UZ", { style: "currency", currency: "EUR", minimumFractionDigits: Number(item.priceAmount) % 1 === 0 ? 0 : 2 }).format(Number(item.priceAmount))}</p><p className="mt-1 lg:mt-2 flex items-center gap-1 text-xs lg:text-sm text-slate-600 dark:text-slate-300"><MarketDetailIcon name="pin" className="size-4" />{item.cityName}</p></div><span aria-hidden="true" className="shrink-0 text-lg text-[var(--text-secondary)] group-hover:text-emerald-600">↗</span>
        </Link>)}
      </div>
      {totalPages > 1 && <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-5 text-sm font-semibold">
        {page > 1 && <Link href={`/market/sellers/${id}?page=${page - 1}`} className="rounded-full border px-5 py-2 hover:bg-emerald-50 dark:hover:bg-[#252a31]">← {locale === "de" ? "Zurück" : "Oldingi"}</Link>}
        <span>{page} / {totalPages}</span>
        {page < totalPages && <Link href={`/market/sellers/${id}?page=${page + 1}`} className="rounded-full border px-5 py-2 hover:bg-emerald-50 dark:hover:bg-[#252a31]">{locale === "de" ? "Weiter" : "Keyingi"} →</Link>}
      </nav>}
    </main><div className="max-lg:[&>footer]:pt-6 max-lg:[&>footer]:pb-[calc(24px+env(safe-area-inset-bottom))]"><Footer /></div></div>;
}
