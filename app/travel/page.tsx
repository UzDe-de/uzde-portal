import Image from "next/image";
import TravelListingCard from "@/components/travel/TravelListingCard";
import { getTravelAuthorProfiles } from "@/lib/travel/travel-author-profiles";
import type { Metadata } from "next";
import { CarFront, UsersRound, Package, Plus, ClipboardList, ArrowUpRight, Search, CalendarDays, ArrowLeftRight } from "lucide-react";
import { getLocale } from "next-intl/server";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Link } from "@/i18n/navigation";
import { getPublishedTravelListings, getTravelRouteSummaries } from "@/lib/travel/travel-repository";
import { TRAVEL_LISTING_KINDS, type TravelListingKind } from "@/types/travel";
import TravelSearchForm from "@/components/travel/TravelSearchForm";
import { isTravelRegion, isTravelCountry, countryLabel, regionLabel } from "@/lib/travel/travel-regions";
import { formatTravelDate, isTravelDate } from "@/lib/travel/travel-calendar";
import styles from "@/components/travel/TravelEditorial.module.css";
import TravelSuggestedRoutes from "@/components/travel/TravelSuggestedRoutes";
import { cleanTravelCity, suggestedTravelRoutes, type TravelService } from "@/lib/travel/travel-routes";
const serviceCards = [
 { id: "ride", icon: CarFront, uz: "Safar", de: "Mitfahrt", uzTitle: "UzDe Safarlar", deTitle: "UzDe Mitfahrten", uzDesc: "Şaharlararo avtomobil safarlari", deDesc: "Fahrten zwischen Städten", image: "/images/travel/hero/ride.webp", uzIntro: "Germaniya va Yevropada birga safar qiling. Maşinangizdagi böş örinlarni taklif qiling yoki öz yönalişingizda safar toping.", deIntro: "Finde Mitfahrgelegenheiten zwischen Städten in Deutschland und Europa oder biete freie Plätze in deinem Auto an." },
 { id: "companion", icon: UsersRound, uz: "Hamroh", de: "Reisebegleitung", uzTitle: "UzDe Hamroh", deTitle: "UzDe Reisebegleitung", uzDesc: "Safarda hamroh topiş yoki yordam beriş", deDesc: "Begleitung und Hilfe auf Reisen", image: "/images/travel/hero/companion.webp", uzIntro: "Özingiz yoki yaqinlaringiz uçun safar hamrohini toping, aeroportda yoki yöl davomida yordam taklif qiling.", deIntro: "Finde für dich oder deine Angehörigen eine Reisebegleitung oder biete Hilfe am Flughafen und unterwegs an." },
 { id: "parcel", icon: Package, uz: "Jönatmalar", de: "Sendungen", uzTitle: "UzDe Jönatmalar", deTitle: "UzDe Sendungen", uzDesc: "Jönatma yuboriş yoki olib ketiş", deDesc: "Sendungen mitgeben oder mitnehmen", image: "/images/travel/hero/parcel.webp", uzIntro: "Hujjat va jönatmalaringizni yölga çiqayotgan insonlar orqali yuboring yoki jönatma olib ketişni taklif qiling.", deIntro: "Finde Reisende, die Pakete oder Dokumente in die gewünschte Richtung mitnehmen, oder biete selbst eine Mitnahme an." },
] as const;
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "UzDe Safarlar" };
export default async function TravelPage({ searchParams }: { searchParams: Promise<{ kind?: string; service?: string; from?: string; to?: string; fromCity?: string; toCity?: string; fromRegion?: string; toRegion?: string; date?: string; womenOnly?: string; cargoType?: string; paymentType?: string }> }) {
 const locale = (await getLocale()) === "de" ? "de" : "uz";
 const params = await searchParams;
 const service: TravelService = params.service === "companion" || params.service === "parcel" ? params.service : "ride";
 const requestedKind = TRAVEL_LISTING_KINDS.includes(params.kind as TravelListingKind) ? params.kind as TravelListingKind : undefined;
 const kind = requestedKind?.startsWith(service === "ride" ? "ride_" : service === "companion" ? "companion_" : "parcel_") ? requestedKind : undefined;
 const code = (v?: string) => typeof v === "string" && /^[A-Za-z]{2}$/.test(v) ? v.toUpperCase() : undefined;
 const from = code(params.from), to = code(params.to);
 const fromCity = cleanTravelCity(params.fromCity), toCity = cleanTravelCity(params.toCity);
 const fromRegion = from && params.fromRegion && isTravelRegion(from, params.fromRegion) ? params.fromRegion : undefined;
 const toRegion = to && params.toRegion && isTravelRegion(to, params.toRegion) ? params.toRegion : undefined;
 const date = typeof params.date === "string" && isTravelDate(params.date) ? params.date : undefined;
 const womenOnly = service !== "parcel" && params.womenOnly === "1";
 const cargoType = service === "parcel" && ["parcel","documents","both"].includes(params.cargoType ?? "") ? params.cargoType : undefined;
 const paymentType = service === "parcel" && ["paid","free","negotiable"].includes(params.paymentType ?? "") ? params.paymentType : undefined;
 const hasFilters = Boolean(kind || from || to || fromCity || toCity || fromRegion || toRegion || date || womenOnly || cargoType || paymentType);
 const routes = hasFilters ? [] : suggestedTravelRoutes(service);
 const [listings, routeSummaries] = await Promise.all([
   getPublishedTravelListings({ service, kind, cargoType, paymentType, womenOnly: womenOnly ? true : undefined, originCountryCode: from, destinationCountryCode: to, originCity: fromCity, destinationCity: toCity, originRegionCode: fromRegion, destinationRegionCode: toRegion, departureDate: date }),
   getTravelRouteSummaries(service, routes).catch((error: unknown) => {
     console.error("Travel route summaries unavailable", error);
     return [];
   }),
 ]);
 const authorProfiles = await getTravelAuthorProfiles(listings.map(item => item.authorUserId));
 const de = locale === "de";
 const activeService = serviceCards.find(card => card.id === service) ?? serviceCards[0];
 const withoutDate = new URLSearchParams({ service });
 for (const [key, value] of Object.entries({ kind, from, to, fromCity, toCity, fromRegion, toRegion, womenOnly: womenOnly ? "1" : undefined, cargoType, paymentType })) {
   if (value) withoutDate.set(key, value);
 }
 const routeLabel = (country: string | undefined, region: string | undefined, city: string | undefined) => {
   if (!country || !isTravelCountry(country)) return city || (de ? "Alle Länder" : "Barça davlatlar");
   return [city, regionLabel(country, region ?? null, locale), countryLabel(country, locale)].filter(Boolean).join(", ");
 };
 const searchRoute = from || to || fromCity || toCity ? `${routeLabel(from, fromRegion, fromCity)} → ${routeLabel(to, toRegion, toCity)}` : null;
 const searchDate = date ? formatTravelDate(date, locale, { dateStyle: "long" }) : null;
 const searchContext = [searchRoute, searchDate].filter(Boolean).join(" · ");
 const emptyTitle = hasFilters
   ? (de ? "Keine passenden Anzeigen gefunden" : "Mos e’lonlar topilmadi")
   : service === "ride" ? (de ? "Noch keine Mitfahrten" : "Hozirça safarlar yöq")
   : service === "companion" ? (de ? "Noch keine Reisebegleitungen" : "Hozirça hamroh e’lonlari yöq")
   : (de ? "Noch keine Sendungen" : "Hozirça jönatmalar yöq");
 const EmptyIcon = activeService.icon;
 return (
  <div className={styles.surface}>
    <Header />
    <main className={`${styles.page} ${styles.catalogPage}`}>
      <section className={styles.hero} aria-labelledby="travel-heading">
        <div className={styles.heroVisual} aria-hidden="true">
          <Image
            src={activeService.image}
            alt=""
            fill
            sizes="(max-width: 639px) calc(100vw - 62px), (max-width: 1280px) 36vw, 420px"
            loading="eager"
            className={styles.heroImage}
          />
        </div>
        <div className={styles.heroCopy}>
          <h1 id="travel-heading" className={styles.heading}>{de ? activeService.deTitle : activeService.uzTitle}</h1>
          <p className={styles.intro}>{de ? activeService.deIntro : activeService.uzIntro}</p>
        </div>
        <div className={styles.actions}>
          <Link href={`/safar/new?service=${service}`} className={styles.primaryAction}>
            <Plus size={19} aria-hidden="true" />{de ? "Anzeige aufgeben" : "E’lon joylaş"}
          </Link>
          <Link href="/safar/mine" className={styles.secondaryAction}>
            <ClipboardList size={17} aria-hidden="true" />{de ? "Meine Anzeigen" : "Mening e’lonlarim"}
          </Link>
        </div>
      </section>
      <nav className={styles.serviceNav} aria-label={de ? "Anzeigenkategorie" : "E’lonlar bölimi"}>
        {serviceCards.map(card => {
          const active = service === card.id;
          const Icon = card.icon;
          return (
            <Link key={card.id} href={`/safar?service=${card.id}`} aria-current={active ? "page" : undefined} className={styles.serviceTab}>
              <span className={styles.serviceIcon}><Icon aria-hidden="true" size={23} strokeWidth={1.7} /></span>
              <span className={styles.serviceCopy}>
                <span className={styles.serviceName}>{de ? card.de : card.uz}</span>
                <span className={styles.serviceDescription}>{de ? card.deDesc : card.uzDesc}</span>
              </span>
              <ArrowUpRight className={styles.serviceArrow} size={19} aria-hidden="true" />
            </Link>
          );
        })}
      </nav>
      <TravelSearchForm
        key={JSON.stringify([service, kind, from, to, fromCity, toCity, fromRegion, toRegion, date, womenOnly, cargoType, paymentType])}
        locale={locale} service={service} kind={kind}
        from={from && isTravelCountry(from) ? from : ""}
        to={to && isTravelCountry(to) ? to : ""}
        fromCity={fromCity} toCity={toCity}
        fromRegion={fromRegion} toRegion={toRegion} date={date} womenOnly={womenOnly}
        cargoType={cargoType} paymentType={paymentType}
      />
      <section className={styles.results} aria-labelledby="travel-results">
        <div className={styles.resultsHeading}>
          <h2 id="travel-results">{de ? "Gefundene Anzeigen" : "Topilgan e’lonlar"} <span className={styles.count}>{listings.length}</span></h2>
          {listings.length > 0 && <span className={styles.sortLabel}>{de ? "Nach Abfahrt sortiert" : "Jönaş vaqti böyiça"}</span>}
        </div>
        {listings.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon} aria-hidden="true">
              <EmptyIcon size={30} strokeWidth={1.6} />
              <span><Search size={16} strokeWidth={2} /></span>
            </div>
            <h3>{emptyTitle}</h3>
            {searchContext && <p className={styles.emptyContext}>{searchContext}</p>}
            <p>{hasFilters
              ? (de ? "Versuche einen anderen Zeitraum oder passe die Filter an." : "Boşqa sanani tanlang yoki qidiruv filtrlarini özgartiring.")
              : (de ? "Erstelle eine Anzeige, damit andere dich finden können." : "Boşqalar sizni topişi uçun e’lon joylang.")}</p>
            <div className={styles.emptyActions}>
              {date && <Link href={`/safar?${withoutDate.toString()}`} className={styles.primaryAction}><CalendarDays size={17} aria-hidden="true" />{de ? "Alle Tage anzeigen" : "Barça sanalarni köriş"}</Link>}
              {hasFilters && <Link href={`/safar?service=${service}`} className={date ? styles.secondaryAction : styles.primaryAction}><ArrowLeftRight size={17} aria-hidden="true" />{de ? "Filter zurücksetzen" : "Filtrlarni tozalaş"}</Link>}
              {!hasFilters && <Link href={`/safar/new?service=${service}`} className={styles.primaryAction}><Plus size={17} aria-hidden="true" />{de ? "Anzeige aufgeben" : "E’lon joylaş"}</Link>}
            </div>
          </div>
        ) : (
          <ul className={styles.listings}>{listings.map(item => <TravelListingCard key={item.id} listing={item} locale={locale} author={authorProfiles[item.authorUserId]} />)}</ul>
        )}
      </section>
      {routes.length > 0 && <TravelSuggestedRoutes locale={locale} service={service} routes={routes} summaries={routeSummaries} />}
    </main>
    <Footer />
  </div>
 );
}
