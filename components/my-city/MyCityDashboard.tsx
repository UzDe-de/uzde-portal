import MyCityMapLoader from "./MyCityMapLoader";
import type {
  ReactNode,
} from "react";

import {
  Link,
} from "@/i18n/navigation";

import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  MapPin,
  UsersRound,
} from "lucide-react";

import AccountSectionHeader from "@/components/account/AccountSectionHeader";
import styles from "@/components/account/AccountEditorial.module.css";

import type {
  MyCityDashboardData,
} from "@/lib/my-city/my-city-dashboard";

type MyCityDashboardProps = Readonly<{
  data: MyCityDashboardData;
}>;

function SectionShell({
  id,
  title,
  description,
  badge,
  children,
}: Readonly<{
  id?: string;
  title: string;
  description: string;
  badge: string;
  children: ReactNode;
}>) {
  return (
    <section id={id} className={styles.citySection}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-950 dark:text-white">
            {title}
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
            {description}
          </p>
        </div>

        <span className={styles.regionLabel}>
          {badge}
        </span>
      </div>

      <div className="mt-5">
        {children}
      </div>
    </section>
  );
}

function EmptyState({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className={styles.cityEmpty}>
      {children}
    </div>
  );
}

function EventList({
  events,
  openLabel,
}: Readonly<{
  events: MyCityDashboardData["city"]["events"];
  openLabel: string;
}>) {
  return (
    <div className={styles.cityEntries}>
      {events.map(
        (event) => (
          <article
            key={event.id}
            className={styles.cityEntry}
          >
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
              {event.startDate}
            </p>

            <h3 className={`mt-2 ${styles.panelHeading}`}>
              {event.title}
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
              {event.excerpt}
            </p>

            <Link
              href={`/events/${event.slug}`}
              className={styles.quietAction}
            >
              {openLabel} →
            </Link>
          </article>
        ),
      )}
    </div>
  );
}

function SpecialistList({
  specialists,
  openLabel,
}: Readonly<{
  specialists: MyCityDashboardData["city"]["specialists"];
  openLabel: string;
}>) {
  return (
    <div className={styles.cityEntries}>
      {specialists.map(
        (specialist) => (
          <article
            key={specialist.id}
            className={styles.cityEntry}
          >
            <h3 className={styles.panelHeading}>
              {specialist.name}
            </h3>

            <p className="mt-1 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              {specialist.profession}
            </p>

            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
              {specialist.shortDescription}
            </p>

            <Link
              href={`/specialists/${specialist.slug}`}
              className={styles.quietAction}
            >
              {openLabel} →
            </Link>
          </article>
        ),
      )}
    </div>
  );
}

export default function MyCityDashboard({
  data,
}: MyCityDashboardProps) {
  const {
    context,
    city,
    region,
  } = data;

  const locale =
    context.locale;

  const location =
    context.homeLocation;
  const mapLocation = data.mapLocation;
  const mapLatitude = mapLocation?.latitude;
  const mapLongitude = mapLocation?.longitude;

  const copy =
    locale === "de"
      ? {
          eyebrow:
            "Meine Stadt",
          noCityTitle:
            "Wählen Sie Ihre Stadt aus",
          noCityDescription:
            "Hinterlegen Sie Ihre Stadt in Ihrem UzDe-ID-Profil. Danach können lokale Inhalte hier angezeigt werden.",
          chooseCity:
            "Stadt auswählen",
          cityBadge:
            "Stadt",
          regionBadge:
            "Bundesland",
          cityEvents:
            "Veranstaltungen in Ihrer Stadt",
          cityEventsDescription:
            "Kommende Veranstaltungen in Ihrer Stadt.",
          noCityEvents:
            "Für Ihre Stadt sind aktuell keine eindeutig zugeordneten kommenden Veranstaltungen verfügbar.",
          citySpecialists:
            "Fachkräfte in Ihrer Stadt",
          citySpecialistsDescription:
            "Fachkräfte vor Ort.",
          noCitySpecialists:
            "Für Ihre Stadt sind aktuell keine eindeutig zugeordneten Fachkräfte verfügbar.",
          regionEvents:
            "Veranstaltungen im Bundesland",
          regionEventsDescription:
            "Kommende Veranstaltungen im Bundesland.",
          noRegionEvents:
            "Für Ihr Bundesland sind aktuell keine eindeutig zugeordneten kommenden Veranstaltungen verfügbar.",
          regionSpecialists:
            "Fachkräfte im Bundesland",
          regionSpecialistsDescription:
            "Fachkräfte im Bundesland.",
          noRegionSpecialists:
            "Für Ihr Bundesland sind aktuell keine eindeutig zugeordneten Fachkräfte verfügbar.",
          community:
            "Regionale Community",
          communityDescription:
            "Veröffentlichte Community-Angebote für Ihr Bundesland.",
          noCommunity:
            "Für Ihr Bundesland ist aktuell keine veröffentlichte regionale Community verfügbar.",
          editorial:
            "Lokale News & Ratgeber",
          editorialDescription:
            "Informationen aus Ihrer Stadt und Region.",
          editorialEmpty:
            "Zurzeit sind keine lokalen News oder Ratgeber verfügbar.",
          viewEvent:
            "Veranstaltung öffnen",
          viewSpecialist:
            "Profil öffnen",
          openCommunity:
            "Community öffnen",
        }
      : {
          eyebrow:
            "Mening şahrim",
          noCityTitle:
            "Şahringizni tanlang",
          noCityDescription:
            "UzDe ID profilingizda yaşayotgan şahringizni tanlang. Mahalliy ma’lumotlar şu yerda körinadi.",
          chooseCity:
            "Şahringizni tanlang",
          cityBadge:
            "Şahar",
          regionBadge:
            "Bundesland",
          cityEvents:
            "Şahardagi tadbirlar",
          cityEventsDescription:
            "Şahringizdagi yaqin tadbirlar.",
          noCityEvents:
            "Hozirça şahringizga işonçli boǵlangan yaqin tadbirlar mavjud emas.",
          citySpecialists:
            "Şahardagi mutaxassislar",
          citySpecialistsDescription:
            "Şahringizda faoliyat yurituvchi mutaxassislar.",
          noCitySpecialists:
            "Hozirça şahringizga işonçli boǵlangan mutaxassislar mavjud emas.",
          regionEvents:
            "Bundesland böyiça tadbirlar",
          regionEventsDescription:
            "Hududingizdagi yaqin tadbirlar.",
          noRegionEvents:
            "Hozirça Bundeslandingizga işonçli boǵlangan yaqin tadbirlar mavjud emas.",
          regionSpecialists:
            "Bundesland böyiça mutaxassislar",
          regionSpecialistsDescription:
            "Hududingizdagi mutaxassislar.",
          noRegionSpecialists:
            "Hozirça Bundeslandingizga işonçli boǵlangan mutaxassislar mavjud emas.",
          community:
            "Hududiy hamjamiyatlar",
          communityDescription:
            "Hududingizdagi e’lon qilingan guruhlar.",
          noCommunity:
            "Hozirça hududingiz uçun e’lon qilingan regional community mavjud emas.",
          editorial:
            "Mahalliy yangilik va qöllanmalar",
          editorialDescription:
            "Şahringiz va hududingizga oid yangiliklar hamda qöllanmalar.",
          editorialEmpty:
            "Hozirça hududingiz uçun mahalliy yangilik yoki qöllanma yöq.",
          viewEvent:
            "Tadbirni oçiş",
          viewSpecialist:
            "Profilni oçiş",
          openCommunity:
            "Communityni oçiş",
        };

  if (!location) {
    return (
      <main className={styles.page}>
        <div className={styles.frame}>
          <AccountSectionHeader locale={locale} title={copy.eyebrow} />
          <div className={styles.emptyPanel}>
            <MapPin size={28} aria-hidden="true" />
            <h2 className={styles.sectionTitle}>{copy.noCityTitle}</h2>
            <p>{copy.noCityDescription}</p>
            <Link href="/account/profile" className={styles.primaryAction}>{copy.chooseCity}<ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.frame}>
        <AccountSectionHeader
          locale={locale}
          eyebrow={copy.eyebrow}
          title={location.cityName ?? location.stateName}
          description={[location.cityName ? location.stateName : null, location.countryCode === "DE" ? (locale === "de" ? "Deutschland" : "Germaniya") : location.countryCode === "UZ" ? (locale === "de" ? "Usbekistan" : "Özbekiston") : location.countryCode].filter(Boolean).join(" · ")}
          action={<Link href="/account/profile" className={styles.editLink}><MapPin size={16} aria-hidden="true" />{locale === "de" ? "Stadt ändern" : "Şaharni özgartiriş"}</Link>}
        />
        <div className={styles.cityOverview}>
        <section
          aria-labelledby="my-city-opportunities"
          className={styles.cityOpportunities}
        >
          <div className="mb-5">
            <h2
              id="my-city-opportunities"
              className={styles.sectionTitle}
            >
              {locale === "de"
                ? "Möglichkeiten in Ihrer Stadt"
                : "Şahringizdagi imkoniyatlar"}
            </h2>
          </div>

          <div className={styles.opportunitiesNav}>
            {[
              {
                id: "my-city-community",
                Icon: UsersRound,
                title: locale === "de" ? "Community" : "Hamjamiyatlar",
                description: region.communities.length > 0
                  ? locale === "de" ? "Regionale Gruppen ansehen" : "Hududiy guruhlarni köriş"
                  : locale === "de" ? "Keine regionalen Gruppen" : "Hozirça guruhlar yöq",
              },
              {
                id: "my-city-events",
                Icon: CalendarDays,
                title: locale === "de" ? "Veranstaltungen" : "Tadbirlar",
                description: city.events.length > 0
                  ? locale === "de" ? "Kommende Veranstaltungen" : "Yaqin tadbirlarni köriş"
                  : locale === "de" ? "Keine lokalen Veranstaltungen" : "Hozirça tadbirlar yöq",
              },
              {
                id: "my-city-specialists",
                Icon: BriefcaseBusiness,
                title: locale === "de" ? "Fachkräfte" : "Mutaxassislar",
                description: city.specialists.length > 0
                  ? locale === "de" ? "Lokale Fachkräfte ansehen" : "Mahalliy mutaxassislar"
                  : locale === "de" ? "Keine lokalen Fachkräfte" : "Hozirça mutaxassis yöq",
              },
            ].map(({ id, Icon, title, description }) => (
              <a
                key={id}
                href={`#${id}`}
                className={styles.destination}
              >
                <span className={styles.destinationIcon}>
                  <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span className={styles.destinationText}>
                  <strong>
                    {title}
                  </strong>
                  <span>
                    {description}
                  </span>
                </span>
                <ArrowUpRight size={18} aria-hidden="true" className={styles.destinationArrow} />
              </a>
            ))}

            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                location.latitude !== null && location.longitude !== null &&
                Number.isFinite(Number(location.latitude)) && Number.isFinite(Number(location.longitude))
                  ? `Moschee near ${location.latitude},${location.longitude}`
                  : `Moschee near ${location.cityName ?? location.stateName}, ${location.countryCode === "DE" ? "Germany" : location.countryCode === "UZ" ? "Uzbekistan" : location.countryCode}`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.destination}
            >
              <span className={styles.destinationIcon}>
                <MapPin size={22} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <div className={styles.destinationText}>
                <h3 className={styles.panelHeading}>
                  {locale === "de" ? "Moscheen" : "Masjidlar"}
                </h3>
                <p className={styles.panelHint}>
                  {locale === "de"
                    ? "Moscheen in Google Maps finden ↗"
                    : "Google Maps orqali masjidlarni topiş ↗"}
                </p>
              </div>
              <ArrowUpRight size={18} aria-hidden="true" className={styles.destinationArrow} />
            </a>
          </div>
        </section>

          <section id="my-city-map" className={styles.cityMap}>
            <h2 className={styles.sectionTitle}>{locale === "de" ? "Ihre Stadt auf der Karte" : "Şahringiz xaritada"}</h2>
            <MyCityMapLoader
              cityName={location.cityName ?? location.stateName}
              stateName={location.stateName}
              countryCode={location.countryCode}
              latitude={mapLatitude ?? null}
              longitude={mapLongitude ?? null}
              locale={locale}
            />
          </section>
        </div>

        <div className={styles.citySections}>


          <SectionShell
            id="my-city-community"
              title={copy.community}
            description={copy.communityDescription}
            badge={copy.regionBadge}
          >
            {region.communities.length === 0 ? (
              <EmptyState>
                {copy.noCommunity}
              </EmptyState>
            ) : (
              <div className={styles.cityEntries}>
                {region.communities.slice(0, 3).map(
                  (community) => (
                    <div
                      key={`${community.shortName}-${community.state}`}
                      className={styles.cityEntry}
                    >
                      <p className="font-bold text-slate-950 dark:text-white">
                        {community.state}
                      </p>

                      <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
                        {community.description}
                      </p>

                      {community.href && (
                        <a
                          href={community.href}
                          target="_blank"
                          rel="noreferrer"
                          className={styles.quietAction}
                        >
                          {copy.openCommunity} →
                        </a>
                      )}
                    </div>
                  ),
                )}
              </div>
            )}
          </SectionShell>

          <SectionShell
            id="my-city-events"
              title={copy.cityEvents}
            description={copy.cityEventsDescription}
            badge={copy.cityBadge}
          >
            {city.events.length === 0 ? (
              <EmptyState>
                {copy.noCityEvents}
              </EmptyState>
            ) : (
              <EventList
                events={city.events}
                openLabel={copy.viewEvent}
              />
            )}
          </SectionShell>

          <SectionShell
            id="my-city-specialists"
              title={copy.citySpecialists}
            description={copy.citySpecialistsDescription}
            badge={copy.cityBadge}
          >
            {city.specialists.length === 0 ? (
              <EmptyState>
                {copy.noCitySpecialists}
              </EmptyState>
            ) : (
              <SpecialistList
                specialists={city.specialists}
                openLabel={copy.viewSpecialist}
              />
            )}
          </SectionShell>

          <SectionShell
            title={copy.regionEvents}
            description={copy.regionEventsDescription}
            badge={copy.regionBadge}
          >
            {region.events.length === 0 ? (
              <EmptyState>
                {copy.noRegionEvents}
              </EmptyState>
            ) : (
              <EventList
                events={region.events}
                openLabel={copy.viewEvent}
              />
            )}
          </SectionShell>

          <SectionShell
            title={copy.regionSpecialists}
            description={copy.regionSpecialistsDescription}
            badge={copy.regionBadge}
          >
            {region.specialists.length === 0 ? (
              <EmptyState>
                {copy.noRegionSpecialists}
              </EmptyState>
            ) : (
              <SpecialistList
                specialists={region.specialists}
                openLabel={copy.viewSpecialist}
              />
            )}
          </SectionShell>

          <SectionShell
            title={copy.editorial}
            description={copy.editorialDescription}
            badge={copy.regionBadge}
          >
            <EmptyState>
              {copy.editorialEmpty}
            </EmptyState>
          </SectionShell>
        </div>
      </div>
    </main>
  );
}
