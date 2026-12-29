import Image from "next/image";
import { parcelCargoLabels } from "@/lib/travel/parcel-details";
import { ArrowRight, CalendarDays, CarFront, Weight, ArrowUpRight, Clock3, Package, Plane, Route, Star, UsersRound } from "lucide-react";
import styles from "./TravelEditorial.module.css";
import { Link } from "@/i18n/navigation";
import PublicUserAvatar from "@/components/account/PublicUserAvatar";
import type { TravelListing } from "@/types/travel";
import type { TravelAuthorProfile } from "@/lib/travel/travel-author-profiles";
import { companionHelpLabels } from "@/lib/travel/companion-details";
import { readableTravelDescription } from "@/lib/travel/travel-description";
import { travelKinds, travelModes } from "@/lib/travel/travel-labels";
import { countryLabel, isTravelCountry } from "@/lib/travel/travel-regions";

export default function TravelListingCard({ listing, locale, author }: { listing: TravelListing; locale: "uz" | "de"; author?: TravelAuthorProfile }) {
  const de = locale === "de";
  const companion = listing.kind.startsWith("companion_");
  const ride = listing.kind.startsWith("ride_");
  const parcel = !companion && !ride;
  const parcelMeta = parcel ? listing.parcelStructured : null;
  const companionMeta = companion ? listing.companionDetails : null;
  const date = new Date(listing.departureAt);
  const formatLocale = de ? "de-DE" : "uz-UZ";
  const dateText = date.toLocaleDateString(formatLocale, { timeZone: listing.departureTimezone, day: "numeric", month: "short", year: "numeric" });
  const timeText = date.toLocaleTimeString(formatLocale, { timeZone: listing.departureTimezone, hour: "2-digit", minute: "2-digit" });
  const knownTime = !parcelMeta?.flexibleDate && (!companion || !companionMeta || companionMeta.departureTimeKnown);
  const description = readableTravelDescription(listing.description, listing.originCity, listing.destinationCity);
  const isFree = parcelMeta?.paymentType === "free" || (listing.priceAmount !== null && Number(listing.priceAmount) === 0);
  const price = listing.priceAmount !== null && !isFree ? new Intl.NumberFormat(formatLocale, { maximumFractionDigits: 2 }).format(Number(listing.priceAmount)) : null;
  const priceText = isFree ? (de ? "Kostenlos" : "Bepul") : price !== null ? `${price} ${listing.priceCurrency ?? ""}` : null;
  const name = author?.displayName || (de ? "Mitglied" : "Foydalanuvçi");
  const Icon = companion ? Plane : ride ? CarFront : Package;
  const kindLabel = travelKinds[listing.kind][locale];
  const displayPrice = parcelMeta?.paymentType === "negotiable" ? (de ? "Preis verhandelbar" : "Narx kelişiladi") : priceText ?? (de ? "Preis auf Anfrage" : "Narx kelişiladi");
  const country = (code: string) => isTravelCountry(code) ? countryLabel(code, locale) : code;
  const help = companionMeta?.helpTypes ?? [];
  const notes = parcel ? [listing.parcelDetails, description].filter(Boolean).filter((value, index, values) => values.indexOf(value) === index).join(" · ") : description;

  return (
    <li className="min-w-0">
      <Link href={`/safar/${listing.slug}`} className={styles.listingCard}>
        <div className={styles.cardTop}>
          <div className={styles.cardKind}>
            <span className={styles.listingIcon}><Icon size={18} strokeWidth={1.8} aria-hidden="true" /></span>
            <span>{kindLabel}</span>
          </div>
          <p className={styles.price}>{displayPrice}</p>
        </div>
        <div className={styles.listingGrid}>
          <div className={styles.listingContent}>
            <h3 className={styles.routeHeading}>
              <span className={styles.routeCity}><strong>{listing.originCity}</strong><small>{country(listing.originCountryCode)}</small></span>
              <span className={styles.routeConnector}><span className="sr-only">{de ? "nach" : "dan"}</span><ArrowRight size={19} aria-hidden="true" /></span>
              <span className={styles.routeCity}><strong>{listing.destinationCity}</strong><small>{country(listing.destinationCountryCode)}</small></span>
            </h3>
            <div className={styles.listingMeta}>
              <span><CalendarDays size={14} aria-hidden="true" />{dateText}{parcelMeta?.flexibleDate ? (de ? " · flexibel" : " · taxminiy") : ""}</span>
              {knownTime && <span><Clock3 size={14} aria-hidden="true" />{timeText}</span>}
              {listing.kind === "ride_offer" && listing.seatsAvailable !== null && <span><UsersRound size={14} aria-hidden="true" />{listing.seatsAvailable} {de ? "freie Plätze" : "böş örin"}</span>}
              {listing.kind === "ride_request" && listing.passengerCount !== null && <span><UsersRound size={14} aria-hidden="true" />{listing.passengerCount} {de ? "Mitreisende" : "yölovçi"}</span>}
              {companion && <span>{travelModes[listing.transportMode][locale]}{listing.flightNumber ? ` · ${listing.flightNumber}` : ""}</span>}
              {companionMeta && <span><Route size={14} aria-hidden="true" />{companionMeta.flightType === "transit" ? (companionMeta.transitAirports.length ? companionMeta.transitAirports.join(" → ") : (de ? "Mit Umstieg" : "Tranzit orqali")) : (de ? "Direktflug" : "Töǵridan-töǵri")}</span>}
              {ride && listing.transitDetails && <span><Route size={14} aria-hidden="true" />{listing.transitDetails}</span>}
              {parcelMeta && <span>{parcelCargoLabels[parcelMeta.cargoType][locale]}</span>}
              {parcelMeta?.weightKg != null && <span><Weight size={14} aria-hidden="true" />{parcelMeta.weightKg} kg</span>}
              {listing.womenOnly && <span className={styles.kindBadge}>{de ? "Nur für Frauen" : "Faqat ayollar uçun"}</span>}
            </div>
            {help.length > 0 && <p className={styles.description}>{help.slice(0, 2).map(type => companionHelpLabels[type][locale]).join(" · ")}{help.length > 2 ? ` · +${help.length - 2}` : ""}</p>}
            {notes && <p className={styles.description}>{notes}</p>}
          </div>
          {!companion && listing.imageThumbKey && <Image src={`/api/travel/images/${listing.id}?size=thumb`} alt="" width={70} height={70} unoptimized loading="lazy" className={styles.listingImage} />}
        </div>
        <div className={styles.cardFooter}>
          <div className={styles.author}>
            <PublicUserAvatar name={author?.displayName} avatarUrl={author?.avatarUrl} />
            <div className={styles.authorCopy}>
              <p>{name}</p>
              {author?.ratingAverage != null && author.ratingCount > 0
                ? <span><Star size={12} fill="currentColor" aria-hidden="true" />{author.ratingAverage.toFixed(1)} ({author.ratingCount})</span>
                : <span>{de ? "Noch nicht bewertet" : "Hali baholanmagan"}</span>}
            </div>
          </div>
          <span className={styles.detailsLink}>{de ? "Details" : "Batafsil"}<ArrowUpRight size={16} aria-hidden="true" /></span>
        </div>
      </Link>
    </li>
  );
}
