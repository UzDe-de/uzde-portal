"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import {
  saveProfileSetupAction,
  type ProfileSetupState,
} from "@/app/[locale]/account/profile/actions";
import { Link, useRouter } from "@/i18n/navigation";
import ProfileAvatarUpload from "@/components/account/ProfileAvatarUpload";
import ProfileCitySearch from "@/components/account/ProfileCitySearch";
import FilterDropdown from "@/components/shared/FilterDropdown";
import styles from "./AccountEditorial.module.css";
import type { Location } from "@/types/location";
import type { PublicUserContext } from "@/types/user";

type Option = Readonly<{ value: string; label: string }>;
type CountryCode = "DE" | "UZ";

type Props = Readonly<{
  locale: "uz" | "de";
  context: PublicUserContext;
  locations: ReadonlyArray<Location>;
  residencyOptions: ReadonlyArray<Option>;
  interestOptions: ReadonlyArray<Option>;
}>;

const initialProfileSetupState: ProfileSetupState = {
  error: null,
  success: null,
};

const controlClass = styles.formControl;

function SectionIcon({ kind }: Readonly<{ kind: "location" | "stage" | "interests" }>) {
  const path = kind === "location"
    ? "M12 21s6-5.1 6-11a6 6 0 1 0-12 0c0 5.9 6 11 6 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"
    : kind === "stage"
      ? "M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9Zm0 5v4l3 2"
      : "M8.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm7 1a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3 20a5.5 5.5 0 0 1 11 0m0 0a4.5 4.5 0 0 1 7 0";

  return (
    <span className={styles.destinationIcon}>
      <svg aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" viewBox="0 0 24 24">
        <path d={path} />
      </svg>
    </span>
  );
}

export default function ProfileSetupForm({
  locale,
  context,
  locations,
  residencyOptions,
  interestOptions,
}: Props) {
  const [state, formAction, pending] = useActionState(saveProfileSetupAction, initialProfileSetupState);
  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      router.replace("/account");
      router.refresh();
    }
  }, [state.success, router]);
  const selectedInterests = new Set(context.interests);
  const currentLocation = context.homeLocation;
  const initialCountry: CountryCode = currentLocation?.countryCode === "UZ" ? "UZ" : "DE";
  const [country, setCountry] = useState<CountryCode>(initialCountry);
  const [stateCode, setStateCode] = useState(currentLocation?.stateCode ?? "");
  const [homeLocationId, setHomeLocationId] = useState(context.profile?.homeLocationId ?? "");
  const [residencyStageTouched, setResidencyStageTouched] = useState(false);
  const [residencyStage, setResidencyStage] = useState(() =>
    residencyOptions.some((option) => option.value === context.profile?.residencyStage)
      ? context.profile?.residencyStage ?? ""
      : "",
  );
  const [locationReset, setLocationReset] = useState(0);
  const locationResetRef = useRef(0);

  const regions = useMemo(
    () => locations.filter((location) => location.countryCode === country && location.type === "state"),
    [country, locations],
  );
  const cities = useMemo(
    () => locations.filter((location) => location.countryCode === country && location.type === "city" && location.stateCode === stateCode),
    [country, locations, stateCode],
  );

  const copy = locale === "de"
    ? {
        name: "Vor- und Nachname", location: "Mein Wohnort", locationHint: "Wählen Sie Land, Region und Wohnort.", country: "Land", countryPlaceholder: "Land auswählen", germany: "Deutschland", uzbekistan: "Usbekistan", region: "Region / Bundesland", regionPlaceholder: "Region auswählen", city: "Wohnort", cityPlaceholder: "Ort auswählen", noCities: "Für diese Region sind noch keine verifizierten Orte verfügbar.", stage: "Meine Situation", stageHint: "Diese Angabe hilft bei späterer Personalisierung.", stagePlaceholder: "Optional auswählen", interests: "Meine Interessen", interestsHint: "Wählen Sie Themen, die für Sie relevant sind.", submit: "Profil speichern", pending: "Wird gespeichert…", myCity: "Zu meiner Stadt →", home: "Zur Startseite",
      }
    : {
        name: "Ism va familiya", location: "Joylaşuvim", locationHint: "Mamlakat, hudud va yaşaş joyingizni tanlang.", country: "Mamlakat", countryPlaceholder: "Mamlakatni tanlang", germany: "Germaniya", uzbekistan: "Özbekiston", region: "Region / Bundesland / Viloyat", regionPlaceholder: "Regionni tanlang", city: "Yaşaş joyim", cityPlaceholder: "Joylaşuvni tanlang", noCities: "Bu hudud uçun hali tekşirilgan şahar ma’lumotlari mavjud emas.", stage: "Mening holatim", stageHint: "Bu ma’lumot sizga mos kontentni tanlaşga yordam beradi.", stagePlaceholder: "Ixtiyoriy tanlang", interests: "Qiziqişlarim", interestsHint: "Siz uçun muhim mavzularni tanlang.", submit: "Profilni saqlaş", pending: "Saqlanmoqda…", myCity: "Mening şahrimga ötiş →", home: "Boş sahifaga qaytiş",
      };

  function changeCountry(value: string) {
    const nextCountry: CountryCode = value === "UZ" ? "UZ" : "DE";
    if (nextCountry === country) return;
    setCountry(nextCountry);
    setLocationReset(++locationResetRef.current);
    setStateCode("");
    setHomeLocationId("");
  }

  function changeRegion(value: string) {
    if (value === stateCode) return;
    setLocationReset(++locationResetRef.current);
    setStateCode(value);
    setHomeLocationId("");
  }

  return (
    <form action={formAction} className={styles.profileForm}>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="residencyStage" value={residencyStage} />
      <input
        type="hidden"
        name="residencyStageTouched"
        value={residencyStageTouched ? "1" : "0"}
      />

      <section className={styles.profilePanel} aria-labelledby="profile-identity-heading">
        <h2 id="profile-identity-heading" className={styles.sectionTitle}>{locale === "de" ? "Persönliche Daten" : "Şaxsiy ma’lumotlar"}</h2>
        <ProfileAvatarUpload locale={locale} initialUrl={context.profile?.avatarUrl ?? null} />
        <div className="mt-5">
          <label htmlFor="profile-display-name" className={styles.formLabel}>{copy.name}</label>
          <input id="profile-display-name" name="displayName" type="text" defaultValue={context.profile?.displayName ?? ""} maxLength={80} autoComplete="name" required className={controlClass} />
        </div>
      </section>

      <section className={styles.profilePanel} aria-labelledby="profile-location-heading">
        <div className="mb-5 flex gap-3">
          <SectionIcon kind="location" />
          <div><h2 id="profile-location-heading" className={styles.panelHeading}>{copy.location}</h2><p className={styles.panelHint}>{copy.locationHint}</p></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className={styles.profileDropdown}>
            <FilterDropdown
              variant="form"
              id="profile-country"
              label={copy.country}
              value={country}
              options={[{ value: "DE", label: copy.germany }, { value: "UZ", label: copy.uzbekistan }]}
              onChange={changeCountry}
            />
          </div>
          <div className={styles.profileDropdown}>
            <FilterDropdown
              variant="form"
              id="profile-region"
              label={copy.region}
              value={stateCode}
              options={[
                { value: "", label: copy.regionPlaceholder },
                ...regions.map((region) => ({ value: region.stateCode, label: region.stateName })),
              ]}
              onChange={changeRegion}
            />
          </div>
        </div>
        <div className="mt-4">
          {country === "DE" ? (
            <ProfileCitySearch
              key={`${country}-${locationReset}`}
              locale={locale}
              value={homeLocationId}
              initialCity={
                currentLocation?.countryCode === "DE" && homeLocationId === currentLocation.id
                  ? currentLocation.cityName ?? ""
                  : ""
              }
              initialState={
                currentLocation?.countryCode === "DE" && homeLocationId === currentLocation.id
                  ? currentLocation.stateName
                  : ""
              }
              onChange={(id, selectedStateName) => {
                if (locationReset !== locationResetRef.current) return;
                setHomeLocationId(id);
                const region = regions.find(
                  (item) => item.stateName === selectedStateName,
                );
                if (region) setStateCode(region.stateCode);
              }}
            />
          ) : (
            <>
              <input type="hidden" name="homeLocationId" value={homeLocationId} disabled={!stateCode || cities.length === 0} />
              <div className={styles.profileDropdown}>
                <FilterDropdown
                  key={stateCode}
                  variant="form"
                  id="profile-home-location"
                  label={copy.city}
                  value={homeLocationId}
                  options={[
                    { value: "", label: copy.cityPlaceholder },
                    ...cities.map((city) => ({ value: city.id, label: city.cityName ?? city.stateName })),
                  ]}
                  onChange={setHomeLocationId}
                  disabled={!stateCode || cities.length === 0}
                />
              </div>
              {stateCode && cities.length === 0 && (
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  {copy.noCities}
                </p>
              )}
            </>
          )}
        </div>
      </section>

      <section className={styles.profilePanel} aria-labelledby="profile-stage-heading">
        <div className="mb-5 flex gap-3"><SectionIcon kind="stage" /><div><h2 id="profile-stage-heading" className={styles.panelHeading}>{copy.stage}</h2><p className={styles.panelHint}>{copy.stageHint}</p></div></div>
        <div className={styles.profileDropdown}>
          <FilterDropdown
            compact
            variant="form"
            id="profile-residency-stage"
            label={copy.stage}
            value={residencyStage}
            options={[{ value: "", label: copy.stagePlaceholder }, ...residencyOptions]}
            onChange={(value) => {
              setResidencyStage(value);
              setResidencyStageTouched(true);
            }}
          />
        </div>
      </section>

      <fieldset className={styles.profilePanel}>
        <legend className="sr-only">{copy.interests}</legend>
        <div className="mb-5 flex gap-3"><SectionIcon kind="interests" /><div><h2 className={styles.panelHeading}>{copy.interests}</h2><p className={styles.panelHint}>{copy.interestsHint}</p></div></div>
        <div className="grid gap-3 sm:grid-cols-2">
          {interestOptions.map((option) => (
            <label key={option.value} className={styles.interestOption}>
              <input type="checkbox" name="interests" value={option.value} defaultChecked={selectedInterests.has(option.value)} className="size-4 accent-emerald-600" />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {state.error && <p role="alert" aria-live="polite" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">{state.error}</p>}
      {state.success && (
        <div role="status" aria-live="polite" className="rounded-3xl border border-emerald-200 bg-emerald-50/90 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/10 sm:p-5">
          <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-200">{state.success}</p>
          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <Link
              href="/my-city"
              className={styles.primaryAction}
            >
              {copy.myCity}
            </Link>
            <Link
              href="/"
              className={styles.editLink}
            >
              {copy.home}
            </Link>
          </div>
        </div>
      )}
      <div className={styles.formActions}>
        <Link href="/account" className={styles.quietAction}>{locale === "de" ? "Abbrechen" : "Bekor qiliş"}</Link>
        <button type="submit" disabled={pending} className={styles.primaryAction}>{pending ? copy.pending : copy.submit}</button>
      </div>
    </form>
  );
}
