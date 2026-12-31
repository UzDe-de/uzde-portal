import { marketPublicKey } from "@/lib/market/market-public-key";
import { formatMarketLocation, formatMarketPrice, marketPriceCaption } from "@/lib/market/market-display";
import { localizeMarketListings } from "@/lib/market/market-translation";
import { getMarketSellerRatingSummary } from "@/lib/market/market-seller-ratings";
import { marketCategoryLabels } from "@/lib/market/market-category";
import { countOwnActiveMarketListings } from "@/lib/market/market-contribution-repository";
import MarketOwnerPanel from "@/components/market/MarketOwnerPanel";
import MarketViewTracker from "@/components/market/MarketViewTracker";
import MarketImageGallery from "@/components/market/MarketImageGallery";
import MarketFavoriteButton from "@/components/market/MarketFavoriteButton";
import MarketContactLinks from "@/components/market/MarketContactLinks";
import ShareButton from "@/components/shared/ShareButton";
import MarketReportForm from "@/components/market/MarketReportForm";
import Image from "next/image";
import MarketDetailIcon from "@/components/market/MarketDetailIcon";
import PublicUserAvatar from "@/components/account/PublicUserAvatar";
import type { Metadata } from "next";
import { Inter_Tight } from "next/font/google";
const editorialFont = Inter_Tight({ subsets: ["latin", "latin-ext"], weight: "600", display: "swap" });
import { getLocale } from "next-intl/server";
import { getCurrentPublicUser } from "@/lib/auth/user";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Link } from "@/i18n/navigation";
import { getReadyMarketImagesForPublishedListing } from "@/lib/market/market-image-repository";
import { getPublishedMarketListingByPublicKey, getMarketSellerForPublishedListing, getRelatedMarketListings, getMarketListingViewCount, getOwnMarketConversationCount } from "@/lib/market/market-repository";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }>; searchParams?: Promise<{ original?: string; from?: string }> };
const copy = {
  uz: { back: "Barcha e’lonlar", sell: "Sotaman", buy: "Sotib olaman", giveaway: "Bepul beraman", free: "Bepul", negotiable: "Narx kelishiladi" },
  de: { back: "Alle Anzeigen", sell: "Verkaufen", buy: "Suche", giveaway: "Verschenken", free: "Kostenlos", negotiable: "Preis auf Anfrage" },
} as const;
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const original = await getPublishedMarketListingByPublicKey((await params).slug);
  const item = original ? (await localizeMarketListings([original], locale))[0] : null;
  if (!item) return { title: "Market", robots: { index: false, follow: false } };
  const images = await getReadyMarketImagesForPublishedListing(item.id);
  const url = `https://uzde.de/${locale}/market/${marketPublicKey(item)}`;
  const price = formatMarketPrice(item, locale);
  const description = [price, item.cityName, item.description].filter(Boolean).join(" · ").slice(0, 190);
  const imageUrl = images[0] ? `https://uzde.de/api/market/og/${images[0].id}` : undefined;
  return {
    title: item.title, description,
    alternates: { canonical: url, languages: { uz: `/uz/market/${marketPublicKey(item)}`, de: `/de/market/${marketPublicKey(item)}` } },
    openGraph: { type: "website", url, siteName: "UzDe", title: `${item.title}${price ? ` — ${price}` : ""}`, description,
      ...(imageUrl ? { images: [{ url: imageUrl, alt: item.title }] } : {}) },
    twitter: { card: imageUrl ? "summary_large_image" : "summary", title: item.title, description,
      ...(imageUrl ? { images: [imageUrl] } : {}) },
  };
}
export default async function MarketDetailPage({ params, searchParams }: Props) {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const t = copy[locale];
  const { slug: publicKey } = await params;
  const query = await searchParams;
  const fromMessages = query?.from === "messages";
  const original = await getPublishedMarketListingByPublicKey(publicKey);
  if (!original) {
    // The conversation may have been open while its listing was removed or expired.
    if (fromMessages) redirect(`/${locale}/market`);
    notFound();
  }
  if (publicKey !== marketPublicKey(original)) {
    const targetQuery = new URLSearchParams();
    if (query?.original === "1") targetQuery.set("original", "1");
    if (fromMessages) targetQuery.set("from", "messages");
    const suffix = targetQuery.size ? `?${targetQuery}` : "";
    permanentRedirect(`/${locale}/market/${marketPublicKey(original)}${suffix}`);
  }
  const localized = original ? (await localizeMarketListings([original], locale))[0] : null;
  if (!original || !localized) notFound();
  const translated = original.contentLanguage !== locale && (localized.title !== original.title || localized.description !== original.description);
  const showOriginal = query?.original === "1";
  const item = translated && showOriginal ? original : localized;
  const [images, seller, relatedOriginal, views] = await Promise.all([
    getReadyMarketImagesForPublishedListing(item.id),
    getMarketSellerForPublishedListing(item.id),
    getRelatedMarketListings(item.id, item.category),
    getMarketListingViewCount(item.id),
  ]);
  const currentUser = await getCurrentPublicUser();
  const isOwnListing = Boolean(seller && currentUser?.user.id === seller.userId);
  const [conversations, listingCount] = isOwnListing && currentUser ? await Promise.all([
    getOwnMarketConversationCount(item.id, currentUser.user.id),
    countOwnActiveMarketListings(currentUser.user.id),
  ]) : [0, 0];
  const sellerRating = seller && !isOwnListing ? await getMarketSellerRatingSummary(seller.userId) : null;
  const dateFormat = new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "uz-UZ", { day: "numeric", month: "long", year: "numeric" });
  const published = dateFormat.format(new Date(item.publishedAt));
  const joined = seller ? dateFormat.format(new Date(seller.joinedAt)) : null;
  const related = await localizeMarketListings(relatedOriginal, locale);
  return <div className="min-h-screen bg-[var(--uzde-editorial-bg)] text-[var(--text-primary)] dark:bg-[var(--uzde-home-surface,#111419)]">
    <Header />
    {!isOwnListing && <MarketViewTracker listingId={item.id} />}
    <main data-market-theme className="mx-auto w-full max-w-[var(--uzde-layout-width)] px-[clamp(16px,3.3vw,112px)] pb-6 lg:pb-28 pt-[calc(var(--header-height)+16px)] sm:pt-28">
      <nav className="flex flex-wrap items-center gap-2 text-sm text-slate-600 dark:text-slate-300" aria-label={locale === "de" ? "Brotkrumennavigation" : "Sahifa yo‘li"}><Link href="/market" className="font-semibold hover:underline">← {t.back}</Link><span aria-hidden="true">/</span><span>{marketCategoryLabels[locale][item.category]}</span></nav>
      <div className="mt-5 grid items-start gap-4 lg:gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] xl:gap-10">
        <div className="contents lg:block lg:min-w-0">
          {images.length > 0 && <div className="[&>section]:mt-0 [&>section>div:first-child>button:first-child]:h-[clamp(200px,28vw,400px)]">
            <MarketImageGallery images={images} title={item.title} locale={locale} />
          </div>}
          <section className="min-w-0 lg:mt-5">
      <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400"><span className="lg:hidden text-xs font-semibold uppercase tracking-wide">{t[item.listingType]}</span><span className="hidden lg:inline">{marketCategoryLabels[locale][item.category]} · {t[item.listingType]} · {formatMarketLocation(item.cityName, item.stateName)}</span></p>
      <h1 className={`${editorialFont.className} mt-2 lg:mt-4 break-words text-[20px] font-semibold leading-snug sm:text-[24px]`}>{item.title}</h1>
      {item.status === "reserved" && <p className="mt-3 inline-flex rounded-lg bg-amber-100 px-3 py-2 text-sm font-bold text-amber-900 dark:bg-amber-900/30 dark:text-amber-200">{locale === "de" ? "Reserviert" : "Band qilingan"}</p>}
      {translated && <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        <span className="text-slate-600 dark:text-slate-300">{showOriginal
          ? (locale === "de" ? "Originaltext" : "Asl matn")
          : (locale === "de" ? "Automatisch übersetzt" : "Avtomatik tarjima")}</span>
        <Link href={showOriginal ? `/market/${marketPublicKey(item)}` : `/market/${marketPublicKey(item)}?original=1`}
          className="font-semibold text-emerald-700 underline underline-offset-4 hover:text-emerald-800 dark:text-emerald-400">
          {showOriginal
            ? (locale === "de" ? "Übersetzung anzeigen" : "Tarjimani ko‘rsatish")
            : (locale === "de" ? "Original anzeigen" : "Asl matnni ko‘rsatish")}
        </Link>
      </div>}

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-[28px] font-semibold leading-tight sm:text-[32px]">{formatMarketPrice({ ...item, priceType: "fixed" }, locale)}</span>
              {item.listingType !== "giveaway" && item.priceAmount !== null && item.priceType === "negotiable" && <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{locale === "de" ? "VB" : "Kelişiladi"}</span>}
            </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs lg:mt-4 lg:gap-x-6 lg:text-sm text-slate-600 dark:text-slate-300">
        <span className="inline-flex items-center gap-2"><MarketDetailIcon name="calendar" className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" /><span className="hidden lg:inline">{locale === "de" ? "Veröffentlicht am" : "Joylangan sana"}: {published}</span><span className="lg:hidden">{new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(item.publishedAt))}</span></span>
        <span className="inline-flex items-center gap-2"><MarketDetailIcon name="pin" className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />{formatMarketLocation(item.cityName, item.stateName)}</span>
        <span className="inline-flex items-center gap-2"><MarketDetailIcon name="eye" className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />{views.toLocaleString(locale === "de" ? "de-DE" : "uz-UZ")} {locale === "de" ? "Aufrufe" : "marta ko‘rilgan"}</span>
      </div>
          </section>
          <section className="order-1 mt-1 border-t border-[var(--border)] pt-4 lg:mt-6 lg:pt-5">
            <h2 className="flex items-center gap-2 text-lg font-semibold lg:text-xl"><MarketDetailIcon name="file" className="h-5 w-5 text-emerald-700" />{locale === "de" ? "Beschreibung" : "Tavsif"}</h2>
            <p className="mt-3 max-w-[75ch] whitespace-pre-line break-words text-[15px] leading-relaxed lg:mt-4 lg:text-base text-slate-700 dark:text-slate-200">{item.description}</p>
          </section>
        </div>
        <aside className="order-2 min-w-0 space-y-3 lg:space-y-4 lg:sticky lg:top-28" aria-label={locale === "de" ? "Anbieter und Aktionen" : "Sotuvchi va amallar"}>
          {isOwnListing ? (
            <MarketOwnerPanel item={item} locale={locale} views={views} conversations={conversations} listingCount={listingCount} published={published} />
          ) : (<>
          <section className="border-t border-[var(--border)] pt-4 lg:border-y lg:py-5">
            <h2 className="flex items-center gap-2 text-base font-semibold"><MarketDetailIcon name="user" className="h-5 w-5 text-emerald-700" />{locale === "de" ? "Anbieter" : "E’lon egasi"}</h2>
            {seller ? <Link href={`/market/sellers/${seller.userId}`} className="mt-3 flex items-center gap-3 rounded-xl lg:mt-4 transition hover:bg-emerald-50 dark:hover:bg-[#252a31]" aria-label={locale === "de" ? "Alle Anzeigen dieses Anbieters" : "Sotuvchining barcha e’lonlari"}><PublicUserAvatar name={seller.displayName} avatarUrl={seller.avatarUrl} size="md" /><p className="font-semibold">{seller?.displayName ?? (locale === "de" ? "Privater Anbieter" : "Shaxsiy sotuvchi")}</p><span className="ml-auto text-emerald-700">→</span></Link> : <div className="mt-4 text-sm text-slate-500">{locale === "de" ? "Anbieter nicht verfügbar" : "Sotuvchi ma’lumoti mavjud emas"}</div>}
            {seller && sellerRating && <div className="mt-2 flex flex-wrap items-center gap-2 text-xs lg:mt-3 lg:text-sm" aria-label={locale === "de" ? "Anbieterbewertung" : "Sotuvchi reytingi"}>
              <span className="whitespace-nowrap text-amber-500" aria-hidden="true">{Array.from({ length: 5 }, (_, index) => index < Math.round(sellerRating.average ?? 0) ? "★" : "☆").join("")}</span>
              {sellerRating.average === null
                ? <span className="text-slate-600 dark:text-slate-300">{locale === "de" ? "Noch keine Bewertungen" : "Hali baholanmagan"}</span>
                : <>
                  <span className="font-semibold text-slate-900 dark:text-white">{sellerRating.average.toFixed(1)} / 5</span>
                  <span className="text-slate-600 dark:text-slate-300">({sellerRating.count} {locale === "de" ? "Bewertungen" : "ta baho"})</span>
                </>}
            </div>}
            {joined && <p className="mt-2 flex items-center gap-2 text-xs lg:mt-3 lg:text-sm text-slate-600 dark:text-slate-300"><MarketDetailIcon name="calendar" className="h-4 w-4 text-emerald-700" />{locale === "de" ? "Mitglied seit" : "Ro‘yxatdan o‘tgan"}: {joined}</p>}
            <p className="hidden lg:flex mt-3 items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><MarketDetailIcon name="pin" className="h-4 w-4 text-emerald-700" />{formatMarketLocation(item.cityName, item.stateName)}</p>
          </section>
          {!isOwnListing && <div className="flex flex-wrap items-start gap-2 pb-2">
            {item.status === "reserved" ? <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">{locale === "de" ? "Diese Anzeige ist derzeit reserviert." : "Bu e’lon hozir band qilingan."}</p> : <div className="min-w-0 flex-1 basis-40 [&>section]:mt-0"><MarketContactLinks contact={item} title={item.title} locale={locale} messaging={seller ? {
              listingId: item.id,
              signedIn: Boolean(currentUser),
              preview: {
                title: item.title,
                authorName: seller.displayName,
                price: formatMarketPrice(item, locale),
                imageUrl: images[0] ? `/api/market/images/${images[0].id}` : null,
              },
            } : undefined} /></div>}
          <MarketFavoriteButton listingId={item.id} locale={locale} />
          <div className="max-lg:[&_button]:!h-12 max-lg:[&_button]:!w-12 max-lg:[&_button]:!rounded-lg [&>div>button]:!h-12 [&>div>button]:!w-12 [&>div>button]:!rounded-lg [&>div>button]:border [&>div>button]:border-[var(--border)]"><ShareButton locale={locale} title={item.title} shareUrl={`https://uzde.de/${locale}/market/${marketPublicKey(item)}`} variant="guide" iconOnly ariaLabel={locale === "de" ? "Anzeige teilen" : "E’lonni ulaşiş"} /></div>
          </div>}
          <MarketReportForm locale={locale} slug={item.slug} listingId={item.id} />
          </>)}
        </aside>
      </div>
      {related.length > 0 && <section className="mt-10 border-t border-slate-200 pt-5 lg:mt-20 lg:pt-8 dark:border-[var(--uzde-home-border,#292e36)]">
        <h2 className="text-xl font-bold sm:text-2xl">{locale === "de" ? "Ähnliche Anzeigen" : "O‘xshash e’lonlar"}</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {related.map(other => <Link key={other.id} href={`/market/${marketPublicKey(other)}`} className="group overflow-hidden rounded-[12px] border border-[var(--border)] bg-white transition hover:border-emerald-500 dark:bg-[var(--uzde-home-card,#191d23)]">
            <div className="relative aspect-[4/3] bg-slate-100 dark:bg-[#252a31]">
              {other.coverImageId ? <Image unoptimized fill sizes="(max-width: 640px) 100vw, 280px" src={`/api/market/images/${other.coverImageId}`} alt={other.title} className="object-cover" /> : <span className="flex h-full items-center justify-center text-sm text-slate-500">{locale === "de" ? "Kein Bild" : "Rasm yo‘q"}</span>}
            </div>
            <div className="p-4"><h3 className="line-clamp-2 font-semibold group-hover:text-emerald-700">{other.title}</h3>
              <p className="mt-2 font-bold text-emerald-700 dark:text-emerald-400">{marketPriceCaption(other, locale) ? `${marketPriceCaption(other, locale)}: ` : ""}{formatMarketPrice(other, locale)}</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1"><MarketDetailIcon name="pin" className="h-4 w-4 text-emerald-700" />{other.cityName}</span>
                <span className="inline-flex items-center gap-1" title={locale === "de" ? "Aufrufe" : "Ko‘rishlar"}><MarketDetailIcon name="eye" className="h-4 w-4 text-sky-600" />{other.viewCount ?? 0}</span>
              </div>
            </div>
          </Link>)}
        </div>
      </section>}
    </main>
    <div className="max-lg:[&>footer]:pt-6 max-lg:[&>footer]:pb-[calc(24px+env(safe-area-inset-bottom))]"><Footer /></div>
  </div>;
}
