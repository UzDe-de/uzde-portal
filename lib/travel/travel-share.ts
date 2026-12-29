import type { TravelListing } from "@/types/travel";
import { travelKinds, travelModes } from "@/lib/travel/travel-labels";
import { parcelCargoLabels } from "@/lib/travel/parcel-details";

type Locale = "uz" | "de";
const SITE_URL = "https://uzde.de";

export function travelShareUrl(slug: string, locale: Locale): string {
  return `${SITE_URL}/${locale}/safar/${encodeURIComponent(slug)}`;
}

/** Public structured fields only: no names, private contacts or free-text notes. */
export function buildTravelShare(item: TravelListing, locale: Locale) {
  const de = locale === "de";
  const formatLocale = de ? "de-DE" : "uz-UZ";
  const kindLabel = travelKinds[item.kind][locale];
  const cleanCity = (value: string) => value.replace(/\s+/g, " ").trim();
  const title = `${kindLabel}: ${cleanCity(item.originCity)} → ${cleanCity(item.destinationCity)}`;
  const departure = new Date(item.departureAt);
  const parcel = item.kind.startsWith("parcel_") ? item.parcelStructured : null;
  const companion = item.kind.startsWith("companion_");
  const date = new Intl.DateTimeFormat(formatLocale, {
    dateStyle: "long", timeZone: item.departureTimezone,
  }).format(departure);
  const time = parcel?.flexibleDate || (companion && item.companionDetails?.departureTimeKnown !== true)
    ? null
    : new Intl.DateTimeFormat(formatLocale, {
      hour: "2-digit", minute: "2-digit", timeZone: item.departureTimezone,
    }).format(departure);
  const price = item.priceAmount === null ? null : Number(item.priceAmount) === 0
    ? (de ? "Kostenlos" : "Bepul")
    : `${new Intl.NumberFormat(formatLocale, { maximumFractionDigits: 2 }).format(Number(item.priceAmount))} ${item.priceCurrency ?? ""}`.trim();
  const payment = parcel?.paymentType === "negotiable" || (item.kind.startsWith("parcel_") && price === null)
    ? (de ? "Preis verhandelbar" : "Narx kelişiladi")
    : price;
  const details = [
    parcel?.flexibleDate ? `${date} (${de ? "flexibel" : "taxminiy"})` : date,
    time,
    item.kind === "ride_offer" && item.seatsAvailable !== null
      ? (de ? `${item.seatsAvailable} freie Plätze` : `${item.seatsAvailable} böş örin`) : null,
    item.kind === "ride_request" && item.passengerCount !== null
      ? (de ? `${item.passengerCount} Mitreisende` : `${item.passengerCount} yölovçi`) : null,
    companion ? travelModes[item.transportMode][locale] : null,
    parcel ? parcelCargoLabels[parcel.cargoType][locale] : null,
    item.womenOnly ? (de ? "Nur für Frauen" : "Faqat ayollar uçun") : null,
    payment,
  ].filter(Boolean).join(" · ");

  const url = travelShareUrl(item.slug, locale);
  return {
    title,
    description: details,
    text: `${title}\n${details}`,
    url,
    imageUrl: item.imageKey ? `${SITE_URL}/api/travel/images/${encodeURIComponent(item.id)}` : `${SITE_URL}/api/social-preview?v=uzde-m19-4`,
  };
}
