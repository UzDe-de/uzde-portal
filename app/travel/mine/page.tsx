import type { Metadata } from "next";
import Image from "next/image";
import { getLocale } from "next-intl/server";
import { ArrowLeft, ArrowRight, CalendarDays, CarFront, ClipboardList, Clock3, Layers, Package, Plus, UsersRound } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Link } from "@/i18n/navigation";
import { requirePublicUser } from "@/lib/auth/user";
import { getOwnTravelListingsSnapshot } from "@/lib/travel/travel-repository";
import { travelKinds } from "@/lib/travel/travel-labels";
import { countryLabel, isTravelCountry } from "@/lib/travel/travel-regions";
import { buildTravelShare } from "@/lib/travel/travel-share";
import { canPublishOwnerListing, matchesOwnerService, ownerListingStatus, ownerServices, ownerStatuses, ownerTravelHref, parseOwnerTravelService, parseOwnerTravelStatus } from "@/lib/travel/travel-owner-filters";
import TravelListingActions from "@/components/travel/TravelListingActions";
import editorial from "@/components/travel/TravelEditorial.module.css";
import styles from "@/components/travel/TravelMine.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "UzDe | My travel listings", robots: { index: false, follow: false } };

const serviceIcons = { all: Layers, ride: CarFront, companion: UsersRound, parcel: Package };

export default async function MyTravelPage({ searchParams }: { searchParams: Promise<{ service?: string | string[]; status?: string | string[] }> }) {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const context = await requirePublicUser(locale, "/safar/mine");
  const { listings, now } = await getOwnTravelListingsSnapshot(context.user.id);
  const params = await searchParams;
  const service = parseOwnerTravelService(params.service);
  const status = parseOwnerTravelStatus(params.status);
  const de = locale === "de";
  const serviceLabels = de
    ? { all: "Alle", ride: "Mitfahrt", companion: "Reisebegleitung", parcel: "Sendungen" }
    : { all: "Barçasi", ride: "Safar", companion: "Hamroh", parcel: "Jönatmalar" };
  const statusLabels = de
    ? { all: "Alle", published: "Aktiv", draft: "Entwürfe", expired: "Abgelaufen", closed: "Geschlossen", hidden: "Ausgeblendet" }
    : { all: "Barçasi", published: "Faol", draft: "Qoralama", expired: "Muddati tugagan", closed: "Yopilgan", hidden: "Yaşirilgan" };
  const entries = listings.flatMap(item => {
    const displayStatus = ownerListingStatus(item, now);
    return displayStatus ? [{ item, displayStatus }] : [];
  });
  const forService = entries.filter(({ item }) => matchesOwnerService(item, service));
  const visible = forService.filter(({ displayStatus }) => status === "all" || status === displayStatus);
  const createHref = service === "all" ? "/safar/new" : `/safar/new?service=${service}`;
  const country = (code: string) => isTravelCountry(code) ? countryLabel(code, locale) : code;
  const totalLabel = de ? `${entries.length} ${entries.length === 1 ? "Anzeige" : "Anzeigen"}` : `${entries.length} ta e’lon`;
  const createLabel = de ? "Neue Anzeige" : "Yangi e’lon";
  const anyListings = entries.length > 0;
  const filtered = service !== "all" || status !== "all";

  return (
    <div className={editorial.surface}>
      <Header />
      <main className={`${editorial.page} ${styles.page}`}>
        <Link href="/safar" className={styles.back}><ArrowLeft size={17} aria-hidden="true" />{de ? "Zurück zu Reisen" : "Sayohat"}</Link>
        <div className={styles.hero}>
          <div>
            <h1 className={styles.heading}>{de ? "Meine Anzeigen" : "Mening e’lonlarim"}</h1>
            <p className={styles.total}>{entries.length === 100 ? (de ? "Letzte 100 Anzeigen" : "Sönggi 100 ta e’lon") : totalLabel}</p>
          </div>
          {anyListings && <Link href={createHref} className={`${editorial.primaryAction} ${styles.createAction}`}><Plus size={19} aria-hidden="true" />{createLabel}</Link>}
        </div>

        <nav className={styles.services} aria-label={de ? "Anzeigenart" : "E’lon turi"}>
          {ownerServices.map(value => {
            const Icon = serviceIcons[value];
            const count = entries.filter(({ item }) => matchesOwnerService(item, value)).length;
            return (
              <Link key={value} href={ownerTravelHref(value, "all")} aria-current={service === value ? "page" : undefined} className={styles.service}>
                <span className={styles.serviceIcon}><Icon size={20} strokeWidth={1.8} aria-hidden="true" /></span>
                <span className={styles.serviceLabel}>{serviceLabels[value]}</span>
                <span className={styles.serviceCount}>{count}</span>
              </Link>
            );
          })}
        </nav>

        <nav className={styles.statuses} aria-label={de ? "Anzeigenstatus" : "E’lon holati"}>
          {ownerStatuses.map(value => {
            const count = value === "all" ? forService.length : forService.filter(entry => entry.displayStatus === value).length;
            if (value === "hidden" && count === 0 && status !== value) return null;
            return (
              <Link key={value} href={ownerTravelHref(service, value)} aria-current={status === value ? "page" : undefined} className={styles.statusTab}>
                {statusLabels[value]} <span>{count}</span>
              </Link>
            );
          })}
        </nav>

        {visible.length === 0 ? (
          <section className={styles.empty}>
            <span className={styles.emptyIcon}><ClipboardList size={34} strokeWidth={1.65} aria-hidden="true" /></span>
            <h2>{anyListings ? (de ? "Keine passenden Anzeigen" : "Mos e’lonlar topilmadi") : (de ? "Noch keine Anzeigen" : "Hozirça e’lonlaringiz yöq")}</h2>
            {!anyListings && <Link href={createHref} className={`${editorial.primaryAction} ${styles.createAction}`}><Plus size={18} aria-hidden="true" />{createLabel}</Link>}
            {anyListings && filtered && <Link href="/safar/mine" className={editorial.secondaryAction}>{de ? "Filter zurücksetzen" : "Filtrlarni tozalaş"}</Link>}
          </section>
        ) : (
          <ul className={styles.listings} aria-label={de ? "Meine Reiseanzeigen" : "Mening sayohat e’lonlarim"}>
            {visible.map(({ item, displayStatus }) => {
              const Icon = item.kind.startsWith("ride_") ? CarFront : item.kind.startsWith("companion_") ? UsersRound : Package;
              const date = new Date(item.departureAt);
              const dateLocale = de ? "de-DE" : "uz-UZ";
              const dateText = date.toLocaleDateString(dateLocale, { timeZone: item.departureTimezone, day: "numeric", month: "short", year: "numeric" });
              const knownTime = !item.parcelStructured?.flexibleDate && (!item.kind.startsWith("companion_") || !item.companionDetails || item.companionDetails.departureTimeKnown);
              const timeText = knownTime ? date.toLocaleTimeString(dateLocale, { timeZone: item.departureTimezone, hour: "2-digit", minute: "2-digit" }) : null;
              const free = item.parcelStructured?.paymentType === "free" || (item.priceAmount !== null && Number(item.priceAmount) === 0);
              const price = item.parcelStructured?.paymentType === "negotiable" ? (de ? "Preis verhandelbar" : "Narx kelişiladi")
                : free ? (de ? "Kostenlos" : "Bepul")
                : item.priceAmount !== null ? `${new Intl.NumberFormat(dateLocale, { maximumFractionDigits: 2 }).format(Number(item.priceAmount))} ${item.priceCurrency ?? ""}`.trim() : null;
              const shared = displayStatus === "published" ? buildTravelShare(item, locale) : undefined;
              return (
                <li key={item.id} className={styles.card}>
                  <div className={styles.cardTop}>
                    <span className={styles.kind}><Icon size={17} aria-hidden="true" />{travelKinds[item.kind][locale]}</span>
                    <span className={styles.badge} data-status={displayStatus}>{de && displayStatus === "draft" ? "Entwurf" : statusLabels[displayStatus]}</span>
                  </div>
                  <div className={styles.cardBody}>
                    <div className={styles.route}>
                      <h2><span>{item.originCity}<small>{country(item.originCountryCode)}</small></span><ArrowRight size={20} aria-hidden="true" /><span>{item.destinationCity}<small>{country(item.destinationCountryCode)}</small></span></h2>
                      <div className={styles.meta}>
                        <span><CalendarDays size={15} aria-hidden="true" />{dateText}{item.parcelStructured?.flexibleDate ? (de ? " · flexibel" : " · taxminiy") : ""}</span>
                        {timeText && <span><Clock3 size={15} aria-hidden="true" />{timeText}</span>}
                        {item.kind === "ride_offer" && item.seatsAvailable !== null && <span><UsersRound size={15} aria-hidden="true" />{item.seatsAvailable} {de ? "freie Plätze" : "böş örin"}</span>}
                        {item.kind === "ride_request" && item.passengerCount !== null && <span><UsersRound size={15} aria-hidden="true" />{item.passengerCount} {de ? "Mitreisende" : "yölovçi"}</span>}
                        {price && <span className={styles.price}>{price}</span>}
                      </div>
                    </div>
                    {item.imageThumbKey && (item.status === "draft" || item.status === "published") && <Image className={styles.photo} src={`/api/travel/images/${item.id}?size=thumb`} alt="" width={62} height={62} unoptimized loading="lazy" />}
                  </div>
                  <TravelListingActions key={`${item.status}:${displayStatus}`} id={item.id} slug={item.slug} status={item.status} locale={locale} canPublish={canPublishOwnerListing(item, now)} shared={shared} />
                </li>
              );
            })}
          </ul>
        )}
      </main>
      <Footer />
    </div>
  );
}
