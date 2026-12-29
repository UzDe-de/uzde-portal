"use client";
import { parcelCargoLabels, parcelPaymentLabels, type ParcelDetails } from "@/lib/travel/parcel-details";
import { companionHelp, companionHelpLabels, companionRelationships, companionRelationshipLabels } from "@/lib/travel/companion-details";
import { readableTravelDescription } from "@/lib/travel/travel-description";


import { useActionState, useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowRight, CarFront, ChevronDown, ImagePlus, MapPin, Package, UsersRound } from "lucide-react";
import FilterDropdown from "@/components/shared/FilterDropdown";
import TravelDatePicker from "./TravelDatePicker";
import editorial from "./TravelEditorial.module.css";
import styles from "./CreateTravelForm.module.css";
import { useRouter } from "@/i18n/navigation";
import { createTravelDraftAction, updateTravelListingAction, type CreateTravelState } from "@/app/travel/new/actions";
import type { TravelListingKind, TravelListing } from "@/types/travel";
import { countryLabel, regionsForCountry, europeanTravelCountries, travelCountries, countryTimezone, type TravelCountry } from "@/lib/travel/travel-regions";

type Category = "ride" | "companion" | "parcel";
const inputClass = styles.input;
const labelClass = styles.label;
const categoryKinds: Record<Category, [TravelListingKind, TravelListingKind]> = {
  ride: ["ride_offer", "ride_request"], companion: ["companion_request", "companion_offer"], parcel: ["parcel_request", "parcel_offer"],
};
const services = [
  { value: "ride", icon: CarFront, uz: "Safar", de: "Mitfahrt" },
  { value: "companion", icon: UsersRound, uz: "Hamroh", de: "Reisebegleitung" },
  { value: "parcel", icon: Package, uz: "Jönatma", de: "Sendung" },
] as const;
const labels: Record<TravelListingKind, { uz: string; de: string }> = {
  ride_offer: { uz: "Maşinamda böş joy bor", de: "Ich biete eine Mitfahrt an" },
  ride_request: { uz: "Yölovçi sifatida joy izlayapman", de: "Ich suche eine Mitfahrgelegenheit" },
  companion_request: { uz: "Hamroh izlayapman", de: "Ich suche eine Reisebegleitung" },
  companion_offer: { uz: "Hamroh böla olaman", de: "Ich kann Reisende begleiten" },
  parcel_request: { uz: "Jönatma yubormoqçiman", de: "Ich möchte etwas versenden" },
  parcel_offer: { uz: "Jönatma olib ketişim mumkin", de: "Ich kann eine Sendung mitnehmen" },
};
function LocalTimeToIso(v: string, zone: string): string {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return "";
  try {
    const [date, time] = v.split("T");
    const [y, m, d] = date.split("-").map(Number);
    const [h, minute] = time.split(":").map(Number);
    const target = Date.UTC(y, m - 1, d, h, minute);
    const formatter = new Intl.DateTimeFormat("en-GB", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    const matching: number[] = [];
    for (let offset = -14 * 60; offset <= 14 * 60; offset += 15) {
      const instant = target - offset * 60000;
      const parts = Object.fromEntries(formatter.formatToParts(new Date(instant)).map(p => [p.type, p.value]));
      if (`${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}` === v) matching.push(instant);
    }
    return matching.length === 1 ? new Date(matching[0]).toISOString() : "";
  } catch { return ""; }
}

function localDateTime(iso: string | null, zone: string): string {
  if (!iso) return "";
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(iso)).map(p => [p.type, p.value]));
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}
// Validate against a clock snapshot captured by a user event, not during render.
function isInvalidDeparture(iso: string, now: number | null): boolean {
  const departureTime = Date.parse(iso);
  return !Number.isFinite(departureTime) || (now !== null && departureTime <= now);
}

export default function CreateTravelForm({ locale, listing, initialCategory = "ride" }: { locale: "uz" | "de"; listing?: TravelListing; initialCategory?: Category }) {
  const router = useRouter();
  const [validationTime, setValidationTime] = useState<number | null>(null);
  const attempted = validationTime !== null;
  const departureErrorId = useId();
  const [originCity, setOriginCity] = useState(listing?.originCity ?? "");
  const [destinationCity, setDestinationCity] = useState(listing?.destinationCity ?? "");
  const [state, action, pending] = useActionState(listing ? updateTravelListingAction : createTravelDraftAction, { error: null } as CreateTravelState);
  const [category, setCategory] = useState<Category>(listing ? listing.kind.split("_")[0] as Category : initialCategory);
  const [kind, setKind] = useState<TravelListingKind>(listing?.kind ?? categoryKinds[initialCategory][0]);
  const [womenOnly, setWomenOnly] = useState(listing?.womenOnly ?? false);
  const [originCountry, setOriginCountry] = useState<TravelCountry>((listing?.originCountryCode ?? (initialCategory === "ride" ? "DE" : "UZ")) as TravelCountry);
  const [destinationCountry, setDestinationCountry] = useState<TravelCountry>((listing?.destinationCountryCode ?? "DE") as TravelCountry);
  const [originRegion, setOriginRegion] = useState(listing?.originRegionCode ?? "");
  const [destinationRegion, setDestinationRegion] = useState(listing?.destinationRegionCode ?? "");
  const initialDeparture = listing ? localDateTime(listing.departureAt, listing.departureTimezone) : "";
  const [departureDate, setDepartureDate] = useState(initialDeparture.slice(0, 10));
  const [departureTime, setDepartureTime] = useState(initialDeparture.slice(11, 16));
  const [arrival, setArrival] = useState(listing ? localDateTime(listing.arrivalAt, listing.departureTimezone) : "");
  const optionalRef = useRef<HTMLDetailsElement>(null);
  const [price, setPrice] = useState(listing?.priceAmount && Number(listing.priceAmount) > 0 ? listing.priceAmount : "");
  const [priceMode, setPriceMode] = useState<"paid" | "free">(listing?.priceAmount !== null && listing?.priceAmount !== undefined && Number(listing?.priceAmount) === 0 ? "free" : "paid");
  const [traveler, setTraveler] = useState(listing?.companionDetails?.relationship ?? "self");
  const [flightType, setFlightType] = useState<"direct" | "transit">(listing?.companionDetails?.flightType ?? "direct");
  const [transitAirports, setTransitAirports] = useState<string[]>(listing?.companionDetails?.transitAirports?.length ? listing.companionDetails.transitAirports : [""]);
  const [originAirport, setOriginAirport] = useState(listing?.companionDetails?.originAirport ?? "");
  const [destinationAirport, setDestinationAirport] = useState(listing?.companionDetails?.destinationAirport ?? "");
  const [airline, setAirline] = useState(listing?.companionDetails?.airline ?? "");
  const [helpTypes, setHelpTypes] = useState<string[]>(listing?.companionDetails?.helpTypes ?? []);
  const [departureTimeKnown, setDepartureTimeKnown] = useState(listing?.companionDetails?.departureTimeKnown ?? Boolean(listing && listing.kind.startsWith("companion_")));
  const [flightNumber, setFlightNumber] = useState(listing?.flightNumber ?? "");
  const [transitDetails, setTransitDetails] = useState(listing?.transitDetails ?? "");
  const [parcelInfo, setParcelInfo] = useState(listing?.parcelDetails ?? "");
  const [cargoType, setCargoType] = useState<ParcelDetails["cargoType"]>(listing?.parcelStructured?.cargoType ?? "parcel");
  const [parcelCurrency, setParcelCurrency] = useState(listing?.priceCurrency ?? "EUR");
  const [parcelPayment, setParcelPayment] = useState<ParcelDetails["paymentType"]>(listing?.parcelStructured?.paymentType ?? (!listing || listing.priceAmount === null ? "negotiable" : Number(listing.priceAmount) === 0 ? "free" : "paid"));
  const [flexibleDate, setFlexibleDate] = useState(listing?.parcelStructured?.flexibleDate ?? false);
  const [weightKg, setWeightKg] = useState(listing?.parcelStructured?.weightKg?.toString() ?? "");
  const [dimensions, setDimensions] = useState(listing?.parcelStructured?.dimensions ?? "");
  const [handover, setHandover] = useState(listing?.parcelStructured?.handover ?? "");
  const [seats, setSeats] = useState(String(listing?.seatsAvailable ?? 1));
  const [passengers, setPassengers] = useState(String(listing?.passengerCount ?? 1));
  const [note, setNote] = useState(listing ? readableTravelDescription(listing.description, listing.originCity, listing.destinationCity) : "");
  const isDe = locale === "de";
  const timezone = countryTimezone(originCountry);
  const timeRequired = category === "ride" || (category === "companion" && departureTimeKnown);
  const departure = departureDate && (!timeRequired || departureTime)
    ? `${departureDate}T${timeRequired ? departureTime : category === "parcel" && departureTime ? departureTime : "12:00"}` : "";
  const departureIso = useMemo(() => LocalTimeToIso(departure, timezone), [departure, timezone]);
  const arrivalIso = useMemo(() => arrival ? LocalTimeToIso(arrival, timezone) : "", [arrival, timezone]);
  useEffect(() => { if (state.createdId) router.push("/safar/mine"); }, [state.createdId, router]);

  function switchCategory(value: Category) {
    if (value === category) return;
    setCategory(value);
    setKind(categoryKinds[value][0]);
    if (value === "ride" && originCountry === "UZ") { setOriginCountry("DE"); setOriginRegion(""); setOriginCity(""); }
    else if (!originCity.trim()) { setOriginCountry(value === "ride" ? "DE" : "UZ"); setOriginRegion(""); }
    if (value === "ride" && destinationCountry === "UZ") { setDestinationCountry("DE"); setDestinationRegion(""); setDestinationCity(""); }
    else if (!destinationCity.trim()) { setDestinationCountry("DE"); setDestinationRegion(""); }
    setArrival("");
  }
  const text = (uz: string, de: string) => isDe ? de : uz;
  const invalid = (condition: boolean) => attempted && condition ? styles.invalid : "";
  const fieldError = (condition: boolean, uz: string, de: string) => attempted && condition
    ? <p role="alert" className={styles.error}>{text(uz, de)}</p> : null;
  const invalidDeparture = isInvalidDeparture(departureIso, validationTime);
  const invalidArrival = Boolean(arrival && (!arrivalIso || (departureIso && Date.parse(arrivalIso) < Date.parse(departureIso))));
  const invalidPrice = category === "parcel"
    ? parcelPayment === "paid" && !!price && (!/^\d{1,10}(?:\.\d{1,2})?$/.test(price) || Number(price) <= 0)
    : priceMode === "paid" && (!price || !/^\d{1,10}(?:\.\d{1,2})?$/.test(price) || Number(price) <= 0);
  const invalidTransit = category === "companion" && flightType === "transit" && (transitAirports.length === 0 || transitAirports.some(x => !x.trim()));
  const invalidHelp = category === "companion" && helpTypes.length === 0;
  const invalidParcelInfo = category === "parcel" && parcelInfo.trim().length < 5;
  const invalidNote = category === "parcel" && note.length > 500;
  const invalidWeight = category === "parcel" && !!weightKg && (!/^\d{1,5}(?:\.\d{1,2})?$/.test(weightKg) || Number(weightKg) <= 0);
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    const now = Date.now();
    setValidationTime(now);
    const invalidDepartureAtSubmit = isInvalidDeparture(departureIso, now);
    const form = event.currentTarget;
    if (invalidArrival || invalidWeight || invalidNote) {
      if (optionalRef.current) optionalRef.current.open = true;
    }
    if (!originCity.trim() || !destinationCity.trim() || invalidDepartureAtSubmit || invalidArrival || invalidTransit || invalidHelp || invalidPrice || invalidParcelInfo || invalidWeight || invalidNote || !form.checkValidity()) {
      event.preventDefault();
      requestAnimationFrame(() => {
        const first = form.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"], :invalid');
        if (first?.matches("fieldset")) first.querySelector<HTMLElement>("input,button")?.focus();
        else first?.focus();
      });
    }
  };

  function select(id: string, label: string, name: string, value: string, onChange: (value: string) => void, options: { value: string; label: string }[]) {
    return <div className={editorial.dropdown}>
      <input type="hidden" name={name} value={value} />
      <FilterDropdown id={id} label={label} value={value} options={options} onChange={onChange} />
    </div>;
  }
  const countries = (category === "ride" ? europeanTravelCountries : travelCountries).map(value => ({ value, label: countryLabel(value, locale) }));
  const title = category === "ride" ? text("Safar e’loni yaratiş", "Mitfahrt erstellen") : category === "companion" ? text("Hamroh e’loni yaratiş", "Reisebegleitung erstellen") : text("Jönatma e’loni yaratiş", "Sendungsanzeige erstellen");
  return <form action={action} onSubmit={onSubmit}
    onChangeCapture={() => { if (attempted) setValidationTime(Date.now()); }}
    onClickCapture={() => { if (attempted) setValidationTime(Date.now()); }}
    onInvalidCapture={event => {
    setValidationTime(Date.now());
    const details = (event.target as HTMLElement).closest("details");
    if (details) details.open = true;
  }} className={styles.form}>
    {listing && <input type="hidden" name="listingId" value={listing.id} />}
    <input type="hidden" name="locale" value={locale} />
    <input type="hidden" name="kind" value={kind} />
    <input type="hidden" name="womenOnly" value={category !== "parcel" && womenOnly ? "on" : ""} />
    <input type="hidden" name="departureAt" value={departureIso} />
    {category === "companion" && <input type="hidden" name="departureTimeKnown" value={departureTimeKnown ? "1" : "0"} />}
    <input type="hidden" name="arrivalAt" value={arrivalIso} />
    <input type="hidden" name="departureTimezone" value={timezone} />
    <input type="hidden" name="priceMode" value={priceMode} />
    {category === "parcel" && <><input type="hidden" name="cargoType" value={cargoType}/><input type="hidden" name="paymentType" value={parcelPayment}/><input type="hidden" name="flexibleDate" value={flexibleDate ? "on" : ""}/><input type="hidden" name="weightKg" value={weightKg}/><input type="hidden" name="dimensions" value={dimensions}/><input type="hidden" name="handover" value={handover}/></>}
    <input type="hidden" name="priceCurrency" value={category === "parcel" ? parcelCurrency : "EUR"} />
    {(category === "parcel" ? parcelPayment === "free" : priceMode === "free") && <input type="hidden" name="priceAmount" value="0" />}
    <input type="hidden" name="title" value="" />
    {kind !== "companion_request" && <input type="hidden" name="travelerRelationship" value="" />}
    <input type="hidden" name="assistanceDetails" value={category === "companion" ? (listing?.assistanceDetails ?? "") : ""} />
    <input type="hidden" name="parcelDetails" value={category === "parcel" ? parcelInfo : ""} />
    <input type="hidden" name="seatsAvailable" value={kind === "ride_offer" ? seats : ""} />
    <input type="hidden" name="passengerCount" value={kind === "ride_request" ? passengers : ""} />
    <input type="hidden" name="transportMode" value={category === "ride" ? "car" : "plane"} />

    {!listing && <h1 className={styles.heading}>{title}</h1>}
    <section className={styles.choicePanel}>
      <fieldset className={styles.fieldset}>
        <legend className={labelClass}>{text("E’lon turi", "Anzeigenart")}</legend>
        <div className={styles.services}>
          {services.map(service => {
            const Icon = service.icon;
            return <button key={service.value} type="button" className={styles.service} aria-pressed={category === service.value} onClick={() => switchCategory(service.value)}>
              <Icon size={21} strokeWidth={1.7} aria-hidden="true" /><span>{service[locale]}</span>
            </button>;
          })}
        </div>
      </fieldset>
      <fieldset className={styles.fieldset}>
        <legend className={labelClass}>{text("Maqsadingiz", "Was möchten Sie tun?")}</legend>
        <div className={styles.purpose}>
          {categoryKinds[category].map(value => <button key={value} type="button" className={styles.option} aria-pressed={kind === value} onClick={() => setKind(value)}>{labels[value][locale]}</button>)}
        </div>
      </fieldset>
    </section>

    <div className={styles.grid}>
      <section className={styles.panel}>
        <h2>{category === "companion" ? text("Parvoz yönalişi", "Flugroute") : text("Yönaliş", "Route")}</h2>
        <div className={styles.route}>
          {(["origin", "destination"] as const).map(side => {
            const origin = side === "origin";
            const country = origin ? originCountry : destinationCountry;
            const city = origin ? originCity : destinationCity;
            return <div key={side} className={styles.place}>
              <h3><MapPin size={17} aria-hidden="true" />{origin ? text("Qayerdan", "Von") : text("Qayerga", "Nach")}</h3>
              <div className={styles.placeFields}>
                {select(`${side}-country`, text("Davlat", "Land"), `${side}CountryCode`, country, v => {
                  if (origin) { setOriginCountry(v as TravelCountry); setOriginRegion(""); }
                  else { setDestinationCountry(v as TravelCountry); setDestinationRegion(""); }
                }, countries)}
                <div>
                  <label htmlFor={`${side}-city`} className={labelClass}>{text("Şahar", "Stadt")}</label>
                  <input id={`${side}-city`} name={`${side}City`} value={city} onChange={e => origin ? setOriginCity(e.target.value) : setDestinationCity(e.target.value)}
                    required maxLength={120} placeholder={country === "UZ" ? text("Masalan, Toşkent", "z. B. Taschkent") : origin ? text("Masalan, Kiel", "z. B. Kiel") : text("Masalan, Frankfurt", "z. B. Frankfurt")}
                    className={`${inputClass} ${invalid(!city.trim())}`} aria-invalid={attempted && !city.trim()} />
                  {fieldError(!city.trim(), "Şaharni kiriting.", "Bitte Stadt eingeben.")}
                </div>
              </div>
            </div>;
          })}
        </div>
        {category === "companion" && <fieldset className={styles.fieldset}>
          <legend className={labelClass}>{text("Parvoz turi", "Flugart")}</legend>
          <div className={styles.purpose}>
            {(["direct", "transit"] as const).map(value => <button key={value} type="button" className={styles.option} aria-pressed={flightType === value} onClick={() => setFlightType(value)}>{value === "direct" ? text("Töǵridan-töǵri", "Direktflug") : text("Tranzit orqali", "Mit Umstieg")}</button>)}
          </div>
          <input type="hidden" name="flightType" value={flightType} />
          {flightType === "transit" && <div className={styles.stack}>
            <p className={labelClass}>{text("Tranzit aeroportlari", "Transitflughäfen")}</p>
            {transitAirports.map((airport, i) => <div key={i} className={styles.transitRow}>
              <input aria-label={`${text("Tranzit aeroporti", "Transitflughafen")} ${i + 1}`} name="transitAirports" required maxLength={120} value={airport} onChange={e => setTransitAirports(items => items.map((x, j) => i === j ? e.target.value : x))}
                placeholder={text("Masalan, Istanbul", "z. B. Istanbul")} className={`${inputClass} ${invalid(!airport.trim())}`} aria-invalid={attempted && !airport.trim()} />
              {transitAirports.length > 1 && <button type="button" className={styles.smallAction} onClick={() => setTransitAirports(items => items.filter((_, j) => i !== j))}>{text("Öçiriş", "Entfernen")}</button>}
            </div>)}
            {transitAirports.length < 5 && <button type="button" className={styles.smallAction} onClick={() => setTransitAirports(items => [...items, ""])}>{text("+ Aeroport qöşiş", "+ Flughafen hinzufügen")}</button>}
            {fieldError(invalidTransit, "Tranzit aeroportini kiriting.", "Bitte Transitflughafen eingeben.")}
          </div>}
        </fieldset>}
      </section>

      <section className={styles.panel}>
        <h2>{text("Sana va şartlar", "Datum und Konditionen")}</h2>
        <div className={styles.twoCols}>
          <div className={`${styles.calendarWrap} ${invalid(invalidDeparture)}`}>
            <TravelDatePicker locale={locale} timeZone={timezone} initialDate="" selectedDate={departureDate} onDateChange={date => {
              setDepartureDate(date);
              if (category === "parcel") setDepartureTime("");
            }} fieldLabel={text("Jönaş sanasi", "Abfahrtsdatum")} emptyLabel={text("Sanani tanlang", "Datum auswählen")} inputName="departureDateDisplay" invalid={attempted && invalidDeparture} errorId={departureErrorId} />
            {attempted && invalidDeparture && <p id={departureErrorId} role="alert" className={styles.error}>{text("Kelajakdagi jönaş sanasi va vaqtini kiriting.", "Bitte zukünftiges Abfahrtsdatum und Uhrzeit eingeben.")}</p>}
          </div>
          {timeRequired && <div>
            <label htmlFor="travel-time" className={labelClass}>{text("Jönaş vaqti", "Abfahrtszeit")}</label>
            <input id="travel-time" type="time" required value={departureTime} onChange={e => setDepartureTime(e.target.value)} className={`${inputClass} ${invalid(!departureTime)}`} />
          </div>}
          {category === "companion" && <label className={styles.checkLine}>
            <input type="checkbox" checked={departureTimeKnown} onChange={e => setDepartureTimeKnown(e.target.checked)} />{text("Uçiş vaqtini kiritiş", "Abflugzeit angeben")}
          </label>}
        </div>
        <p className={styles.hint}>{text(`Mahalliy vaqt: ${countryLabel(originCountry, "uz")}`, `Ortszeit: ${countryLabel(originCountry, "de")}`)}</p>

        {category === "ride" && <div className={styles.twoCols}>
          <div>
            <label htmlFor="travel-people" className={labelClass}>{kind === "ride_offer" ? text("Böş örinlar", "Freie Plätze") : text("Yölovçilar soni", "Personen")}</label>
            <input id="travel-people" type="number" min={1} max={20} required value={kind === "ride_offer" ? seats : passengers}
              onChange={e => kind === "ride_offer" ? setSeats(e.target.value) : setPassengers(e.target.value)} className={inputClass} />
          </div>
        </div>}
        {category !== "parcel" ? <fieldset className={styles.fieldset}>
          <legend className={labelClass}>{text("Narx", "Preis")}</legend>
          <div className={styles.purpose}>
            {(["paid", "free"] as const).map(value => <button key={value} type="button" aria-pressed={priceMode === value} className={styles.option} onClick={() => setPriceMode(value)}>{value === "paid" ? text("Pullik", "Kostenpflichtig") : text("Bepul", "Kostenlos")}</button>)}
          </div>
          {priceMode === "paid" && <div className={styles.priceField}>
            <label htmlFor="travel-price" className={labelClass}>{text("Narx (EUR)", "Preis (EUR)")}</label>
            <input id="travel-price" name="priceAmount" value={price} onChange={e => setPrice(e.target.value)} inputMode="decimal" pattern="[0-9]+([.][0-9]{1,2})?" required placeholder="25.00" className={`${inputClass} ${invalid(invalidPrice)}`} aria-invalid={attempted && invalidPrice} />
            {fieldError(invalidPrice, "Narxni 0 dan katta qilib kiriting.", "Bitte einen Preis größer als 0 eingeben.")}
          </div>}
        </fieldset> : <div className={styles.stack}>
          {select("parcel-cargo", text("Yuk turi", "Sendungsart"), "cargoTypeDisplay", cargoType, v => setCargoType(v as ParcelDetails["cargoType"]), Object.entries(parcelCargoLabels).map(([value, labels]) => ({ value, label: labels[locale] })))}
          {select("parcel-payment", text("Tölov turi", "Zahlungsart"), "paymentTypeDisplay", parcelPayment, v => setParcelPayment(v as ParcelDetails["paymentType"]), Object.entries(parcelPaymentLabels).map(([value, labels]) => ({ value, label: labels[locale] })))}
          {parcelPayment === "paid" && <div className={styles.twoCols}>
            <div>
              <label htmlFor="parcel-price" className={labelClass}>{text("Narx (ixtiyoriy)", "Preis (optional)")}</label>
              <input id="parcel-price" name="priceAmount" value={price} onChange={e => setPrice(e.target.value)} inputMode="decimal" pattern="[0-9]+([.][0-9]{1,2})?" placeholder="25.00" className={`${inputClass} ${invalid(invalidPrice)}`} aria-invalid={attempted && invalidPrice} />
              {fieldError(invalidPrice, "Narxni tekşiring.", "Bitte Preis prüfen.")}
            </div>
            {select("parcel-currency", text("Valyuta", "Währung"), "currencyDisplay", parcelCurrency, setParcelCurrency, ["EUR", "USD", "UZS"].map(value => ({ value, label: value })))}
          </div>}
          <div>
            <label htmlFor="travel-parcel" className={labelClass}>{kind === "parcel_request" ? text("Nima yubormoqçisiz?", "Was möchten Sie versenden?") : text("Qanday yuk olib keta olasiz?", "Was können Sie mitnehmen?")}</label>
            <textarea id="travel-parcel" required minLength={5} maxLength={2000} rows={2} value={parcelInfo} onChange={e => setParcelInfo(e.target.value)} className={`${inputClass} ${invalid(invalidParcelInfo)}`} aria-invalid={attempted && invalidParcelInfo} />
            {fieldError(invalidParcelInfo, "Kamida 5 ta belgi kiriting.", "Bitte mindestens 5 Zeichen eingeben.")}
          </div>
        </div>}
      </section>
    </div>

    {category === "companion" && <section className={styles.panel}>
      <h2>{text("Hamrohlik", "Reisebegleitung")}</h2>
      {kind === "companion_request" && <div className={styles.relationship}>
        {select("travel-traveler", text("Kim uçun?", "Für wen?"), "travelerRelationship", traveler, value => setTraveler(value as typeof traveler), companionRelationships.map(x => ({ value: x, label: companionRelationshipLabels[x][locale] })))}
      </div>}
      <fieldset className={styles.fieldset} aria-invalid={attempted && invalidHelp}>
        <legend className={labelClass}>{kind === "companion_request" ? text("Qanday yordam kerak?", "Welche Hilfe wird benötigt?") : text("Qanday yordam bera olasiz?", "Welche Hilfe bieten Sie an?")}</legend>
        <div className={styles.helpGrid}>
          {companionHelp.map(x => <label key={x} className={styles.helpOption}>
            <input type="checkbox" name="helpTypes" value={x} checked={helpTypes.includes(x)} onChange={e => setHelpTypes(items => e.target.checked ? [...items, x] : items.filter(v => v !== x))} />
            <span>{companionHelpLabels[x][locale]}</span>
          </label>)}
        </div>
        {fieldError(invalidHelp, "Kamida bitta yordam turini tanlang.", "Bitte mindestens eine Hilfeart auswählen.")}
      </fieldset>
    </section>}

    <details ref={optionalRef} className={styles.optional}>
      <summary><span>{text("Qöşimça ma’lumotlar (ixtiyoriy)", "Weitere Angaben (optional)")}</span><ChevronDown size={20} aria-hidden="true" /></summary>
      <div className={styles.optionalBody}>
        <div className={styles.twoCols}>
          {(["origin", "destination"] as const).map(side => {
            const origin = side === "origin";
            const country = origin ? originCountry : destinationCountry;
            const region = origin ? originRegion : destinationRegion;
            return category === "companion" ? <div key={side}>
              <label className={labelClass} htmlFor={`${side}-airport`}>{origin ? text("Jönaş aeroporti", "Abflughafen") : text("Yetib boriş aeroporti", "Zielflughafen")}</label>
              <input id={`${side}-airport`} name={origin ? "originAirport" : "destinationAirport"} maxLength={120} value={origin ? originAirport : destinationAirport} onChange={e => origin ? setOriginAirport(e.target.value) : setDestinationAirport(e.target.value)} className={inputClass} />
            </div> : regionsForCountry(country).length > 0 ? <div key={side}>
              {select(`${side}-region`, origin ? text("Jönaş hududi", "Abfahrtsregion") : text("Boriş hududi", "Zielregion"), `${side}RegionCode`, region, v => origin ? setOriginRegion(v) : setDestinationRegion(v),
                [{ value: "", label: text("Tanlanmagan", "Nicht gewählt") }, ...regionsForCountry(country).map(r => ({ value: r.code, label: r[locale] }))])}
            </div> : null;
          })}
          <div>
            <label htmlFor="travel-arrival" className={labelClass}>{text("Yetib keliş sanasi va vaqti", "Ankunft: Datum und Uhrzeit")}</label>
            <input id="travel-arrival" type="datetime-local" value={arrival} onChange={e => setArrival(e.target.value)} className={`${inputClass} ${invalid(invalidArrival)}`} aria-invalid={attempted && invalidArrival} />
            {fieldError(invalidArrival, "Yetib keliş vaqtini tekşiring.", "Bitte Ankunftszeit prüfen.")}
          </div>
          {category === "companion" && <>
            <div><label className={labelClass} htmlFor="travel-airline">{text("Aviakompaniya", "Fluggesellschaft")}</label><input id="travel-airline" name="airline" value={airline} onChange={e => setAirline(e.target.value)} maxLength={120} className={inputClass} /></div>
            <div><label className={labelClass} htmlFor="travel-flight">{text("Reys raqami", "Flugnummer")}</label><input id="travel-flight" name="flightNumber" value={flightNumber} onChange={e => setFlightNumber(e.target.value)} maxLength={32} className={inputClass} /></div>
          </>}
          {category === "parcel" && <>
            <div><label className={labelClass} htmlFor="parcel-weight">{text("Oǵirlik (kg)", "Gewicht (kg)")}</label><input id="parcel-weight" value={weightKg} onChange={e => setWeightKg(e.target.value)} inputMode="decimal" pattern="[0-9]+([.][0-9]{1,2})?" className={`${inputClass} ${invalid(invalidWeight)}`} aria-invalid={attempted && invalidWeight} />{fieldError(invalidWeight, "Oǵirlikni tekşiring.", "Bitte Gewicht prüfen.")}</div>
            <div><label className={labelClass} htmlFor="parcel-dimensions">{text("Ölçam", "Maße")}</label><input id="parcel-dimensions" value={dimensions} onChange={e => setDimensions(e.target.value)} maxLength={120} className={inputClass} /></div>
            <div><label className={labelClass} htmlFor="parcel-handover">{text("Topşiriş usuli", "Übergabeart")}</label><input id="parcel-handover" value={handover} onChange={e => setHandover(e.target.value)} maxLength={200} className={inputClass} /></div>
          </>}
        </div>
        {category === "ride" && <div><label htmlFor="travel-transit" className={labelClass}>{text("Oraliq bekatlar", "Zwischenstopps")}</label><textarea id="travel-transit" name="transitDetails" value={transitDetails} onChange={e => setTransitDetails(e.target.value)} maxLength={1000} rows={2} className={inputClass} /></div>}
        {category !== "parcel" ? <label className={styles.checkLine}><input type="checkbox" checked={womenOnly} onChange={event => setWomenOnly(event.target.checked)} />{text("Faqat ayollar uçun", "Nur für Frauen")}</label> : <label className={styles.checkLine}><input type="checkbox" checked={flexibleDate} onChange={e => setFlexibleDate(e.target.checked)} />{text("Sana moslaşuvçan", "Datum flexibel")}</label>}
        <div><label htmlFor="travel-description" className={labelClass}>{text("Izoh", "Anmerkung")}</label><textarea id="travel-description" name="description" maxLength={category === "parcel" ? 500 : 5000} rows={3} value={note} onChange={e => setNote(e.target.value)} placeholder={text("Qöşimça izoh", "Weitere Hinweise")} className={`${inputClass} ${invalid(invalidNote)}`} aria-invalid={attempted && invalidNote} />{fieldError(invalidNote, "Izoh 500 belgidan oşmasin.", "Maximal 500 Zeichen.")}</div>
        <div className={styles.upload}>
          <label htmlFor="travel-image" className={labelClass}><ImagePlus size={18} aria-hidden="true" />{text("E’lon rasmi", "Anzeigenbild")}</label>
          <input id="travel-image" name="travelImage" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif" />
          <p className={styles.hint}>JPEG, PNG, WebP, HEIC · max. 30 MB</p>
        </div>
      </div>
    </details>
    <div className={styles.finish}>
      {state.error && <p role="alert" className={styles.serverError}>{state.error}</p>}
      <p className={styles.hint}>{category === "parcel" ? text("Taqiqlangan buyumlar va maxfiy ma’lumotlarni yozmang.", "Keine verbotenen Gegenstände oder vertraulichen Daten angeben.") : text("Pasport raqami, çipta kodi yoki maxfiy ma’lumotlarni yozmang.", "Keine Passnummern, Buchungscodes oder vertraulichen Daten angeben.")}</p>
      <button type="submit" disabled={pending} className={styles.submit}>{pending ? text("Saqlanmoqda", "Wird gespeichert") : listing ? text("Özgarişlarni saqlaş", "Änderungen speichern") : text("E’lonni saqlaş", "Anzeige speichern")}<ArrowRight size={20} aria-hidden="true" /></button>
    </div>
  </form>;
}
