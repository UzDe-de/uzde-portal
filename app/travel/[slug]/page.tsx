import { getTravelAuthorProfiles } from "@/lib/travel/travel-author-profiles";
import { parcelCargoLabels, parcelPaymentLabels } from "@/lib/travel/parcel-details";
import { companionHelpLabels, companionRelationshipLabels } from "@/lib/travel/companion-details";
import type { Metadata } from "next";
import { cache, type ReactNode } from "react";
import { notFound, redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { getCurrentPublicUser } from "@/lib/auth/user";
import { CalendarDays, Clock3, Armchair, CarFront, UsersRound, Package, ArrowLeft, Plane, MapPin, CheckCircle2, ShieldCheck, Building2, Hash, Route, ArrowRight, Weight, Ruler, Handshake, FileText, CreditCard } from "lucide-react";
import Header from "@/components/Header";
import PublicUserAvatar from "@/components/account/PublicUserAvatar";
import Footer from "@/components/Footer";
import { Link } from "@/i18n/navigation";
import { getExpiredPublishedTravelBySlug, getPublishedTravelBySlug } from "@/lib/travel/travel-repository";
import { travelKinds, travelModes } from "@/lib/travel/travel-labels";
import { countryLabel, isTravelCountry, regionLabel } from "@/lib/travel/travel-regions";
import { readableTravelDescription } from "@/lib/travel/travel-description";
import ShareButton from "@/components/shared/ShareButton";
import { buildTravelShare, travelShareUrl } from "@/lib/travel/travel-share";
import editorial from "@/components/travel/TravelEditorial.module.css";
import styles from "./TravelDetail.module.css";
import StartConversationButton from "@/components/messaging/StartConversationButton";
type DetailField = { label: string; value: string; icon: typeof CarFront };

function DetailGrid({ fields }: { fields: ReadonlyArray<DetailField> }) {
  return (
    <dl className={styles.infoGrid}>
      {fields.map(({ label, value, icon: FieldIcon }) => (
        <div key={label} className={styles.infoCell}>
          <span className={styles.infoIcon}><FieldIcon size={18} aria-hidden="true" /></span>
          <div><dt>{label}</dt><dd>{value}</dd></div>
        </div>
      ))}
    </dl>
  );
}

function TravelPhoto({ listingId, alt }: { listingId: string; alt: string }) {
  return <section className={styles.photoCard}>
    {/* eslint-disable-next-line @next/next/no-img-element -- Travel uploads are pre-optimized WebP; their natural dimensions are not stored. */}
    <img src={`/api/travel/images/${listingId}`} alt={alt} className={styles.photo} />
  </section>;
}

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }>; searchParams?: Promise<{ from?: string }> };
const getTravelListing = cache(getPublishedTravelBySlug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const item = await getTravelListing((await params).slug);
  if (!item) return {
    title: locale === "de" ? "Reiseanzeige" : "Safar e’loni",
    robots: { index: false, follow: false },
  };
  const shared = buildTravelShare(item, locale);
  return {
    title: shared.title,
    description: shared.description,
    alternates: {
      canonical: shared.url,
      languages: { uz: travelShareUrl(item.slug, "uz"), de: travelShareUrl(item.slug, "de") },
    },
    openGraph: {
      type: "website",
      siteName: "UzDe",
      locale: locale === "de" ? "de_DE" : "uz_UZ",
      url: shared.url,
      title: shared.title,
      description: shared.description,
      images: [{ url: shared.imageUrl, alt: shared.title, ...(item.imageKey ? { type: "image/webp" } : { type: "image/png", width: 1200, height: 630 }) }],
    },
    twitter: {
      card: "summary_large_image",
      title: shared.title,
      description: shared.description,
      images: [shared.imageUrl],
    },
  };
}

export default async function TravelDetailPage({ params, searchParams }: Props) {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const { slug } = await params;
  const item = await getTravelListing(slug);
  if (!item) {
    if ((await searchParams)?.from === "messages") redirect(`/${locale}/safar`);
    const expired = await getExpiredPublishedTravelBySlug(slug);
    if (!expired) notFound();
    const de = locale === "de";
    return <div className={editorial.surface}><Header />
      <main className={styles.page}>
        <Link href="/safar" className={styles.back}><ArrowLeft size={16} aria-hidden="true" />{de ? "Zurück zu Reisen" : "Safarlarga qaytiş"}</Link>
        <section className={`${styles.card} mt-5`}>
          <h1 className="text-xl font-semibold">{de ? "Diese Reiseanzeige ist abgelaufen" : "Bu safar e’lonining muddati tugagan"}</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{de ? "Die Abreise liegt bereits zurück. Diese Anzeige wird nicht mehr in der Suche angezeigt." : "Safar sanasi ötib ketgan. Bu e’lon endi qidiruv natijalarida körsatilmaydi."}</p>
        </section>
      </main><Footer /></div>;
  }
  const de = locale === "de";
  const listing = item;
  const currentUser = await getCurrentPublicUser();
  const isOwnListing = currentUser?.user.id === item.authorUserId;
  const date = new Date(item.departureAt);
  const formattedDate = date.toLocaleDateString(de ? "de-DE" : "uz-UZ", { timeZone: item.departureTimezone, dateStyle: "long" });
  const formattedTime = date.toLocaleTimeString(de ? "de-DE" : "uz-UZ", { timeZone: item.departureTimezone, hour: "2-digit", minute: "2-digit" });
  const Icon = item.kind.startsWith("ride_") ? CarFront : item.kind.startsWith("companion_") ? UsersRound : Package;
  const description = readableTravelDescription(item.description, item.originCity, item.destinationCity);
  const service = item.kind.startsWith("parcel_") ? "parcel" : item.kind.startsWith("companion_") ? "companion" : "ride";
  const backLabel = service === "parcel" ? (de ? "Sendungen" : "Jönatmalar")
    : service === "companion" ? (de ? "Reisebegleitung" : "Hamroh") : (de ? "Mitfahrten" : "Safarlar");
  const kindLabel = travelKinds[item.kind][locale];
  const shared = buildTravelShare(item, locale);
  const profiles = await getTravelAuthorProfiles([item.authorUserId]);
  const author = profiles[item.authorUserId];
  const card = styles.card;
  const price = item.priceAmount === null ? null : Number(item.priceAmount) === 0
    ? (de ? "Kostenlos" : "Bepul")
    : `${new Intl.NumberFormat(de ? "de-DE" : "uz-UZ", { maximumFractionDigits: 2 }).format(Number(item.priceAmount))} ${item.priceCurrency ?? ""}`.trim();
  const locationLabel = (country: string, region: string | null) => [
    isTravelCountry(country) ? countryLabel(country, locale) : country,
    regionLabel(country, region, locale) ?? region,
  ].filter(Boolean).join(" · ");
  const fromLabel = locationLabel(item.originCountryCode, item.originRegionCode);
  const toLabel = locationLabel(item.destinationCountryCode, item.destinationRegionCode);
  const safetyText = service === "parcel"
    ? (de ? "Versenden Sie keine verbotenen Gegenstände. Veröffentlichen Sie keine Passnummern oder persönlichen Dokumente. Vereinbaren Sie die Übergabe nur mit vertrauenswürdigen Personen." : "Taqiqlangan buyumlarni jönatmang. Pasport raqamlari va şaxsiy hujjatlarni ommaga joylamang. Topşiriş şartlarini işonçli odamlar bilan kelişing.")
    : (de ? "Teilen Sie keine vertraulichen Reisedokumente öffentlich. Klären Sie Details vor der Reise." : "Maxfiy sayohat hujjatlarini ommaga ulaşmang. Safardan oldin barça tafsilotlarni aniqlaştiring.");

  function renderDetail(overview: ReactNode, extra: ReactNode, amount: string | null = price, paymentLabel?: string) {
    return (
      <div className={editorial.surface}>
        <Header />
        <main className={styles.page}>
          <div className={styles.topbar}>
            <Link href={`/safar?service=${service}`} className={styles.back}>
              <ArrowLeft size={17} aria-hidden="true" />{backLabel}
            </Link>
          </div>
          <header className={styles.hero}>
            <div className={styles.category}>
              <span className={styles.categoryIcon}><Icon size={20} strokeWidth={1.7} aria-hidden="true" /></span>
              <span>{kindLabel}{service !== "ride" && <span className={styles.mode}> · {travelModes[listing.transportMode][locale]}</span>}</span>
            </div>
            <h1 className={styles.title}>
              <span>{listing.originCity}</span>
              <span className="sr-only">{de ? "nach" : "dan"}</span>
              <ArrowRight className={styles.direction} strokeWidth={1.6} aria-hidden="true" />
              <span>{listing.destinationCity}</span>
            </h1>
            <p className={styles.locations}><MapPin size={16} aria-hidden="true" />{fromLabel}{fromLabel !== toLabel && <> <span aria-hidden="true">→</span> {toLabel}</>}</p>
            {(listing.womenOnly || (listing.kind === "companion_request" && listing.companionDetails?.relationship)) && (
              <div className={styles.badges}>
                {listing.kind === "companion_request" && listing.companionDetails?.relationship && <span className={styles.badge}>{companionRelationshipLabels[listing.companionDetails.relationship][locale]}</span>}
                {listing.womenOnly && <span className={styles.badge}>{de ? "Nur für Frauen" : "Faqat ayollar uçun"}</span>}
              </div>
            )}
          </header>
          <div className={styles.layout}>
            <div className={styles.overview}>{overview}</div>
            <aside className={styles.aside}>
              <section className={card}>
                {amount !== null && <div className={styles.priceBox}>
                  <span>{de ? "Preis" : "Narx"}</span>
                  <strong>{amount}</strong>
                  {paymentLabel && <span>{paymentLabel}</span>}
                </div>}
                <h2>{isOwnListing ? (de ? "Meine Anzeige" : "Mening e’lonim") : (de ? "Inserent" : "E’lon beruvçi")}</h2>
                <div className={styles.author}>
                  <PublicUserAvatar name={author?.displayName} avatarUrl={author?.avatarUrl} size="md" />
                  <div className={styles.authorText}>
                    <strong>{author?.displayName || (de ? "Mitglied" : "Foydalanuvçi")}</strong>
                    <span>{author?.ratingAverage != null && author.ratingCount > 0 ? `${author.ratingAverage.toFixed(1)} (${author.ratingCount})` : (de ? "Noch nicht bewertet" : "Hali baholanmagan")}</span>
                  </div>
                </div>
                {listing.publishedAt && <p className={styles.published}>{de ? "Veröffentlicht:" : "E’lon sanasi:"} {new Date(listing.publishedAt).toLocaleDateString(de ? "de-DE" : "uz-UZ", { timeZone: listing.departureTimezone, dateStyle: "medium" })}</p>}
                <div className={styles.contact}>
                  {isOwnListing
                    ? <Link href={`/safar/mine/${listing.id}/edit`} className={editorial.primaryAction}>{de ? "Anzeige bearbeiten" : "E’lonni tahrirlaş"}</Link>
                    : <StartConversationButton
                        kind="travel" listingId={listing.id} de={de} fullWidth signedIn={Boolean(currentUser)}
                        preview={{
                          title: `${listing.originCity} → ${listing.destinationCity}`,
                          authorName: author?.displayName,
                          price: amount,
                          imageUrl: listing.imageThumbKey ? `/api/travel/images/${listing.id}?size=thumb` : listing.imageKey ? `/api/travel/images/${listing.id}` : null,
                        }}
                      />}
                </div>
                <div className={styles.share}>
                  <ShareButton
                    title={shared.title}
                    shareText={shared.text}
                    shareUrl={shared.url}
                    locale={locale}
                    ariaLabel={de ? "Anzeige teilen" : "E’lonni ulaşiş"}
                  />
                </div>
              </section>
            </aside>
            <div className={styles.extra}>
              {extra}
              <section className={styles.safety}>
                <ShieldCheck size={19} aria-hidden="true" />
                <div><h2>{de ? "Sicherheitshinweis" : "Xavfsizlik tavsiyasi"}</h2><p>{safetyText}</p></div>
              </section>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (item.kind.startsWith("parcel_")) {
    const parcel = item.parcelStructured;
    const cost = parcel?.paymentType === "negotiable" || price === null ? (de ? "Preis verhandelbar" : "Narx kelişiladi") : price;
    const details: DetailField[] = [
      {label: de ? "Datum" : "Sana", value: `${formattedDate}${parcel?.flexibleDate ? (de ? " · flexibel" : " · taxminiy") : ` · ${formattedTime}`}`, icon: CalendarDays},
      ...(parcel ? [{label: de ? "Sendungsart" : "Yuk turi", value: parcelCargoLabels[parcel.cargoType][locale], icon: Package}] : []),
      {label: de ? "Zahlungsart" : "Tölov turi", value: parcel ? parcelPaymentLabels[parcel.paymentType][locale] : (de ? "Nicht angegeben" : "Körsatilmagan"), icon: CreditCard},
      ...(parcel?.weightKg != null ? [{label: de ? "Gewicht" : "Oǵirlik", value: `${parcel.weightKg} kg`, icon: Weight}] : []),
      ...(parcel?.dimensions ? [{label: de ? "Maße" : "Ölçam", value: parcel.dimensions, icon: Ruler}] : []),
    ];
    const notes = [item.parcelDetails, description].filter((v): v is string => Boolean(v?.trim())).filter((v,i,a) => a.indexOf(v) === i);
    return renderDetail(
      <section className={card}>
        <h2 className="flex items-center gap-2"><Package size={19} aria-hidden="true" />{de ? "Sendungsdetails" : "Jönatma ma’lumotlari"}</h2>
        <DetailGrid fields={details} />
        {parcel?.handover && <div className={styles.transit}>
          <Handshake size={19} aria-hidden="true" />
          <div><h3>{de ? "Übergabe / Abholung" : "Qabul qiliş / topşiriş"}</h3><p className={styles.prose}>{parcel.handover}</p></div>
        </div>}
      </section>,
      <>
          {item.imageKey && <TravelPhoto listingId={item.id} alt={de ? "Bild der Sendung" : "Jönatma rasmi"} />}
          {notes.length > 0 && <section className={card}><h2 className="flex items-center gap-2 text-base font-bold sm:text-lg"><FileText size={19} className="text-emerald-700"/>{de ? "Weitere Angaben" : "Qöşimça ma’lumot"}</h2><div className="mt-3 space-y-2">{notes.map((note,i) => <p key={i} className={styles.prose}>{note}</p>)}</div></section>}
      </>,
      cost,
      parcel ? parcelPaymentLabels[parcel.paymentType][locale] : undefined,
    );
  }
  if (item.kind.startsWith("companion_") && item.companionDetails) {
    const c = item.companionDetails;
    const isRequest = item.kind === "companion_request";
    const info: DetailField[] = [
      {label:de ? "Flugart" : "Parvoz turi",value:c.flightType === "direct" ? (de ? "Direktflug" : "Töǵridan-töǵri") : (de ? "Mit Umstieg" : "Tranzit orqali"),icon:Route},
      ...(c.transitAirports.length ? [{label:de ? "Umstieg" : "Tranzit",value:c.transitAirports.join(" → "),icon:Plane}] : []),
      {label:de ? "Abflugdatum" : "Uçiş sanasi",value:formattedDate,icon:CalendarDays},
      ...(c.departureTimeKnown ? [{label:de ? "Abflugzeit" : "Uçiş vaqti",value:formattedTime,icon:Clock3}] : []),
      ...(c.arrivalAt ? [{label:de ? "Ankunft" : "Yetib keliş",value:new Date(c.arrivalAt).toLocaleString(de ? "de-DE" : "uz-UZ", {timeZone:item.departureTimezone,dateStyle:"medium",timeStyle:"short"}),icon:CalendarDays}] : []),
      ...(c.airline ? [{label:de ? "Fluggesellschaft" : "Aviakompaniya",value:c.airline,icon:Building2}] : []),
      ...(item.flightNumber ? [{label:de ? "Flugnummer" : "Reys raqami",value:item.flightNumber,icon:Hash}] : []),
    ];
    return renderDetail(
            <section className={card}>
              <h2 className="flex items-center gap-2 text-base font-bold"><Plane size={19} className="text-emerald-700"/>{de ? "Fluginformationen" : "Parvoz ma’lumotlari"}</h2>
              <div className="mx-auto mt-3 grid w-full max-w-[540px] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-0 border-y border-slate-100 py-3 dark:border-slate-800">
                <div className="min-w-0 justify-self-end"><div className="flex items-center gap-1.5 font-semibold"><MapPin size={16} className="shrink-0 text-emerald-700"/><span className="break-words">{item.originCity}</span></div><p className="mt-1 break-words pl-5 text-xs text-slate-500">{item.originCountryCode}{c.originAirport ? ` · ${c.originAirport}` : ""}</p></div>
                <div className="flex min-w-0 items-center justify-center gap-1.5 px-2"><span aria-hidden="true" className="h-px w-[clamp(10px,4vw,48px)] bg-slate-300 dark:bg-slate-600"/><Plane size={21} className="shrink-0 text-slate-400"/><span aria-hidden="true" className="h-px w-[clamp(10px,4vw,48px)] bg-slate-300 dark:bg-slate-600"/></div>
                <div className="min-w-0 justify-self-start"><div className="flex items-center gap-1.5 font-semibold"><MapPin size={16} className="shrink-0 text-emerald-700"/><span className="break-words">{item.destinationCity}</span></div><p className="mt-1 break-words pl-5 text-xs text-slate-500">{item.destinationCountryCode}{c.destinationAirport ? ` · ${c.destinationAirport}` : ""}</p></div>
              </div>
              <DetailGrid fields={info} />
            </section>,
      <>
            {c.helpTypes.length > 0 && <section className={card}><h2 className="flex items-center gap-2 text-base font-bold"><CheckCircle2 size={18} className="text-emerald-700"/>{isRequest ? (de ? "Benötigte Hilfe" : "Kerakli yordam") : (de ? "Angebotene Hilfe" : "Taklif qilinayotgan yordam")}</h2><div className="mt-3 flex flex-wrap gap-2">{c.helpTypes.map(x=><span key={x} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"><CheckCircle2 size={14}/>{companionHelpLabels[x][locale]}</span>)}</div></section>}
            {description && <section className={card}><h2 className="text-base font-bold">{de ? "Weitere Angaben" : "Qöşimça ma’lumot"}</h2><p className={`${styles.prose} mt-3`}>{description}</p></section>}
      </>,
    );
  }
  const rideInfo: DetailField[] = [
    { label: de ? "Abreisedatum" : "Jönaş sanasi", value: formattedDate, icon: CalendarDays },
    { label: de ? "Abreisezeit" : "Jönaş vaqti", value: formattedTime, icon: Clock3 },
    ...(item.kind === "ride_offer" && item.seatsAvailable !== null ? [{
      label: de ? "Freie Plätze" : "Böş örinlar", value: String(item.seatsAvailable), icon: Armchair,
    }] : []),
    ...(item.kind === "ride_request" && item.passengerCount !== null ? [{
      label: de ? "Mitreisende" : "Yölovçilar", value: String(item.passengerCount), icon: UsersRound,
    }] : []),
    { label: de ? "Verkehrsmittel" : "Transport", value: travelModes[item.transportMode][locale], icon: Icon },
  ];
  return renderDetail(
    <section className={card}>
      <h2>{de ? "Reiseinformationen" : "Safar ma’lumotlari"}</h2>
      <DetailGrid fields={rideInfo} />
      {item.transitDetails && !item.companionDetails && <div className={styles.transit}>
        <Route size={18} aria-hidden="true" /><div><h3>{de ? "Zwischenstopps / Hinweise" : "Oraliq bekatlar / izoh"}</h3><p className={styles.prose}>{item.transitDetails}</p></div>
      </div>}
    </section>,
    <>
    {(item.flightNumber || (!item.companionDetails && item.assistanceDetails) || item.parcelDetails || description) && <section className={card}><h2 className="mb-4 text-lg font-bold">{de ? "Weitere Angaben" : "Qöşimça ma’lumot"}</h2>
      {item.flightNumber && <p className="mb-3 text-sm text-slate-700 dark:text-slate-200"><strong>{de ? "Flug:" : "Reys:"}</strong> {item.flightNumber}</p>}
      {!item.companionDetails && item.assistanceDetails && <p className={`${styles.prose} mb-3`}>{item.assistanceDetails}</p>}
      {item.parcelDetails && <p className={`${styles.prose} mb-3`}>{item.parcelDetails}</p>}
      {description && <p className={styles.prose}>{description}</p>}
    </section>}
      {item.imageKey && <TravelPhoto listingId={item.id} alt={`${item.originCity} → ${item.destinationCity}`} />}
    </>,
  );
}
