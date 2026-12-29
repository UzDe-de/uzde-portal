"use client";

import { useId, useState } from "react";
import FilterDropdown from "@/components/shared/FilterDropdown";
import TravelDatePicker from "./TravelDatePicker";
import { ArrowLeftRight, ChevronDown, MapPin, Search, SlidersHorizontal } from "lucide-react";
import styles from "./TravelEditorial.module.css";
import { usePathname } from "next/navigation";
import { TRAVEL_LISTING_KINDS, type TravelListingKind } from "@/types/travel";
import { travelKinds } from "@/lib/travel/travel-labels";
import {
  countryLabel,
  countryTimezone,
  travelCountries,
  regionsForCountry,
  type TravelCountry,
} from "@/lib/travel/travel-regions";

type CountryFilter = TravelCountry | "";

type Props = {
  locale: "uz" | "de";
  service: "ride" | "companion" | "parcel";
  kind?: TravelListingKind;
  from?: CountryFilter;
  to?: CountryFilter;
  fromCity?: string;
  toCity?: string;
  fromRegion?: string;
  toRegion?: string;
  date?: string;
  womenOnly?: boolean;
  cargoType?: string; paymentType?: string;
};

type TravelFilterOption<T extends string> = Readonly<{ value: T; label: string }>;

function TravelFilter<T extends string>({
  name, label, value, options, onChange, disabled = false,
}: {
  name: string;
  label: string;
  value: T;
  options: ReadonlyArray<TravelFilterOption<T>>;
  onChange: (value: T) => void;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <fieldset className={styles.dropdown} disabled={disabled}>
      <input type="hidden" name={name} value={value} disabled={disabled} />
      <FilterDropdown id={id} label={label} value={value} options={options} onChange={onChange} />
    </fieldset>
  );
}

export default function TravelSearchForm({
  locale,
  service,
  kind,
  from = "",
  to = "",
  fromCity = "",
  toCity = "",
  fromRegion = "",
  toRegion = "",
  date = "",
  womenOnly = false,
  cargoType = "", paymentType = "",
}: Props) {
  const pathname = usePathname();
  const [origin, setOrigin] = useState<CountryFilter>(from);
  const [destination, setDestination] = useState<CountryFilter>(to);
  const [originCity, setOriginCity] = useState(fromCity);
  const [destinationCity, setDestinationCity] = useState(toCity);
  const [originRegion, setOriginRegion] = useState(fromRegion);
  const [destinationRegion, setDestinationRegion] = useState(toRegion);
  const [selectedKind, setSelectedKind] = useState<string>(kind ?? "");
  const [selectedCargo, setSelectedCargo] = useState(cargoType);
  const [selectedPayment, setSelectedPayment] = useState(paymentType);
  const de = locale === "de";
  const countryOptions: TravelFilterOption<CountryFilter>[] = [
    { value: "", label: de ? "Alle Länder" : "Barça davlatlar" },
    ...travelCountries.map((value) => ({ value, label: countryLabel(value, locale) })),
  ];

  const swapDirection = () => {
    setOrigin(destination);
    setDestination(origin);
    setOriginCity(destinationCity);
    setDestinationCity(originCity);
    setOriginRegion(destinationRegion);
    setDestinationRegion(originRegion);
  };

  const countryField = (
    name: "from" | "to",
    country: CountryFilter,
    setCountry: (value: CountryFilter) => void,
    setRegion: (value: string) => void,
  ) => (
    <TravelFilter<CountryFilter>
      name={name}
      label={name === "from" ? (de ? "Abfahrtsland" : "Jönaş davlati") : (de ? "Zielland" : "Boriş davlati")}
      value={country}
      options={countryOptions}
      onChange={(value) => { setCountry(value); setRegion(""); }}
    />
  );

  const cityField = (
    name: "fromCity" | "toCity",
    city: string,
    setCity: (value: string) => void,
    country: CountryFilter,
  ) => (
    <label className={styles.cityField}>
      <span className={styles.fieldLabel}>{name === "fromCity" ? (de ? "Von" : "Qayerdan") : (de ? "Nach" : "Qayerga")}</span>
      <span className={styles.cityControl}>
        <MapPin size={18} aria-hidden="true" />
        <input type="text" name={name} value={city} maxLength={120} autoComplete="off"
          placeholder={country ? countryLabel(country, locale) : (de ? "Stadt eingeben" : "Şahar nomi")}
          onChange={event => setCity(event.target.value)} />
      </span>
    </label>
  );

  const regionField = (
    name: "from" | "to",
    country: CountryFilter,
    region: string,
    setRegion: (value: string) => void,
  ) => (
    <TravelFilter
      name={`${name}Region`}
      label={name === "from" ? (de ? "Abfahrtsregion" : "Jönaş hududi") : (de ? "Zielregion" : "Boriş hududi")}
      value={region}
      options={[
        { value: "", label: de ? "Alle Regionen" : "Barça hududlar" },
        ...(country ? regionsForCountry(country) : []).map((item) => ({ value: item.code, label: item[locale] })),
      ]}
      disabled={!country}
      onChange={setRegion}
    />
  );

  return (
    <form action={pathname} method="get" className={styles.searchForm}>
      <input type="hidden" name="service" value={service} />
      <div className={styles.searchGrid}>
        <div className={styles.routeFields}>
          {cityField("fromCity", originCity, setOriginCity, origin)}
          <button type="button" aria-label={de ? "Richtung tauschen" : "Yönalişni almaştiriş"} onClick={swapDirection} className={styles.swapButton}>
            <ArrowLeftRight size={20} aria-hidden="true" />
          </button>
          {cityField("toCity", destinationCity, setDestinationCity, destination)}
        </div>
        <div className={styles.dateAndSubmit}>
          <TravelDatePicker locale={locale} initialDate={date} timeZone={origin ? countryTimezone(origin) : "Europe/Berlin"} />
          <button type="submit" className={styles.searchButton}><Search size={18} aria-hidden="true" />{de ? "Suchen" : "Qidiriş"}</button>
        </div>
      </div>
      <details className={styles.filters} open={Boolean(kind || from || to || fromRegion || toRegion || womenOnly || cargoType || paymentType)}>
        <summary className={styles.filterTrigger}><SlidersHorizontal size={17} aria-hidden="true" /><span>{de ? "Weitere Filter" : "Qöşimça filtrlar"}</span><ChevronDown size={16} aria-hidden="true" className={styles.filterChevron} /></summary>
        <div className={styles.countryFilterGrid}>
          {countryField("from", origin, setOrigin, setOriginRegion)}
          {countryField("to", destination, setDestination, setDestinationRegion)}
        </div>
        <div className={styles.filterGrid}>
          {regionField("from", origin, originRegion, setOriginRegion)}
          {regionField("to", destination, destinationRegion, setDestinationRegion)}
          <TravelFilter
            name="kind"
            label={de ? "Anzeigenart" : "E’lon turi"}
            value={selectedKind}
            options={[
              { value: "", label: de ? "Alle Anzeigen" : "Barça e’lonlar" },
              ...TRAVEL_LISTING_KINDS.filter((listingKind) => listingKind.startsWith(`${service}_`)).map((value) => ({ value, label: travelKinds[value][locale] })),
            ]}
            onChange={setSelectedKind}
          />
        </div>
        {service === "parcel" && (
          <div className={styles.parcelFilters}>
            <TravelFilter
              name="cargoType"
              label={de ? "Sendungsart" : "Yuk turi"}
              value={selectedCargo}
              options={[
                { value: "", label: de ? "Alle" : "Barçasi" },
                { value: "parcel", label: de ? "Paket" : "Yuk" },
                { value: "documents", label: de ? "Dokumente" : "Hujjat" },
                { value: "both", label: de ? "Beides" : "Ikkalasi" },
              ]}
              onChange={setSelectedCargo}
            />
            <TravelFilter
              name="paymentType"
              label={de ? "Zahlungsart" : "Tölov turi"}
              value={selectedPayment}
              options={[
                { value: "", label: de ? "Alle" : "Barçasi" },
                { value: "paid", label: de ? "Kostenpflichtig" : "Tölovli" },
                { value: "free", label: de ? "Kostenlos" : "Bepul" },
                { value: "negotiable", label: de ? "Verhandelbar" : "Kelişiladi" },
              ]}
              onChange={setSelectedPayment}
            />
          </div>
        )}
        {service !== "parcel" && <label className={styles.checkboxField}><input type="checkbox" name="womenOnly" value="1" defaultChecked={womenOnly} className="h-4 w-4 accent-emerald-700" />{de ? "Nur für Frauen" : "Faqat ayollar uçun"}</label>}
        <div className={styles.resetRow}><a href={`${pathname}?service=${service}`} className={styles.resetLink}>{de ? "Zurücksetzen" : "Tozalaş"}</a></div>
      </details>
    </form>
  );
}
