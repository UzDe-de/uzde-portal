import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import type { Metadata } from "next";
import Image from "next/image";
import { Inter_Tight } from "next/font/google";
import styles from "../PlacesEditorial.module.css";
import { ArrowLeft, ArrowUpRight, MapPin, Globe, Phone, Building2, GraduationCap, Stethoscope, UtensilsCrossed } from "lucide-react";
import SpecialistEmailPopover from "@/components/specialists/SpecialistEmailPopover";
import PlaceAddressPopover from "@/components/places/PlaceAddressPopover";
import PlaceMiniMap from "@/components/places/PlaceMiniMap";
import ShareButton from "@/components/shared/ShareButton";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Link } from "@/i18n/navigation";
import { getDb } from "@/lib/db";
import { getPublicPlace } from "@/lib/places/places-repository";
import { getPlaceExtra } from "@/lib/places/place-extras";

const editorialFont = Inter_Tight({ subsets: ["latin", "latin-ext"], weight: "600", display: "swap", variable: "--places-heading-font" });

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
type Founder = { slug: string; name: string; avatar_url: string | null };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const place = await getPublicPlace(locale, slug);
  return { title: place ? `${place.name} | UzDe` : "Places | UzDe", robots: place ? undefined : { index: false } };
}

export default async function PlaceDetail({ params }: Props) {
  const { slug } = await params;
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const place = await getPublicPlace(locale, slug);
  if (!place) notFound();
  const extra = getPlaceExtra(place.slug);
  const logoSrc = (place.slug === "marakand-restaurant" ? "/images/places/marakand-restaurant-transparent.webp" : place.logoPath) || (place.slug === "taste-of-samarkand" ? "/images/places/taste-of-samarkand.webp" : null);

  const founders = await getDb().query<Founder>(`
    SELECT s.slug, s.name, s.avatar_url
    FROM place_entrepreneurs pe
    JOIN places p ON p.id = pe.place_id
    JOIN specialists s ON s.id = pe.specialist_id
    WHERE p.slug = $1 AND p.status = 'published' AND s.status = 'published'
    ORDER BY s.name ASC
  `, [slug]);
  const address = [place.address, place.postalCode, place.city].filter(Boolean).join(", ");
  const mapQuery = place.latitude !== null && place.longitude !== null
    ? `${place.latitude},${place.longitude}`
    : `${address}, Germany`;

  const CategoryIcon =
    place.category === "restaurant" ? UtensilsCrossed :
    place.slug === "polar-dent" ? Stethoscope :
    place.slug === "bildung-beruf" ? GraduationCap :
    Building2;

  const categories = {
    uz: { restaurant: "Restoran va kafe", hotel: "Mehmonxona", shop: "Dökon", service: "Xizmat", organization: "Taşkilot", other: "Boşqa" },
    de: { restaurant: "Restaurant & Café", hotel: "Hotel", shop: "Geschäft", service: "Dienstleistung", organization: "Organisation", other: "Sonstige" },
  };
  const categoryLabel = place.categoryLabel || categories[locale][place.category];
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const websiteLabel = locale === "de" ? (extra?.websiteLabelDe ?? "Website besuchen") : (extra?.websiteLabelUz ?? "Veb-saytga ötiş");
  const mapLabel = locale === "de" ? "In Google Maps öffnen" : "Xaritada oçiş";
  const phoneLabel = locale === "de" ? "Anrufen" : "Qönğiroq qiliş";
  return (
    <div className={`${styles.surface} ${editorialFont.variable}`}>
      <Header />
      <main className={`${styles.page} ${styles.detailPage}`}>
        <Link href="/places" className={styles.backLink}>
          <ArrowLeft size={18} aria-hidden="true" />{locale === "de" ? "Alle Orte" : "Barça joylar"}
        </Link>
        <article>
          <header className={styles.profileHeader}>
            <div className={styles.profileCopy}>
              <span className={styles.category}><CategoryIcon size={18} aria-hidden="true" />{categoryLabel}</span>
              <h1 className={styles.profileTitle}>{place.name}</h1>
              {address && <p className={styles.profileAddress}><MapPin size={20} aria-hidden="true" /><span>{address}</span></p>}
            </div>
            {logoSrc && (
              <div className={styles.profileLogo} data-logo-theme={place.slug === "marakand-restaurant" ? "dark" : place.slug === "dill-vegan" ? "dill" : undefined}>
                <Image unoptimized={logoSrc.startsWith("/api/")} src={logoSrc} alt="" fill sizes="(min-width: 1024px) 360px, (min-width: 768px) 30vw, 230px" className={styles.logoImage} priority />
              </div>
            )}
          </header>
          <div className={address ? styles.detailGrid : styles.detailGridSingle}>
            <div className={styles.infoColumn}>
              {place.description && (
                <section className={styles.infoSection}>
                  <h2 className={styles.sectionHeading}>{locale === "de" ? "Über das Unternehmen" : "Taşkilot haqida"}</h2>
                  <p className={styles.description}>{place.description}</p>
                </section>
              )}
              <section className={styles.infoSection}>
                <h2 className={styles.sectionHeading}>{locale === "de" ? "Kontakt & Links" : "Aloqa va havolalar"}</h2>
                <div className={styles.actions}>
                  {place.website && /^https?:\/\//i.test(place.website) && (
                    <a href={place.website} target="_blank" rel="noopener noreferrer nofollow" className={styles.primaryAction}>
                      <Globe size={19} aria-hidden="true" />{websiteLabel}<ArrowUpRight size={17} aria-hidden="true" />
                    </a>
                  )}
                  {address && <a href={mapLink} target="_blank" rel="noopener noreferrer" aria-label={mapLabel} title={mapLabel} className={styles.contactIcon}><MapPin size={20} aria-hidden="true" /></a>}
                  {extra?.instagram && <a href={extra.instagram} target="_blank" rel="noopener noreferrer nofollow" aria-label="Instagram" title="Instagram" className={styles.contactIcon}><svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></a>}
                  {extra?.phone && <a href={`tel:${extra.phone}`} aria-label={phoneLabel} title={phoneLabel} className={styles.contactIcon}><Phone aria-hidden="true" size={20} /></a>}
                  <ShareButton title={place.name} locale={locale} iconOnly ariaLabel={locale === "de" ? "Profil teilen" : "Profilni ulaşiş"} />
                  {extra?.email && <SpecialistEmailPopover email={extra.email} label={locale === "de" ? "E-Mail" : "Email"} copyLabel={locale === "de" ? "Kopieren" : "Nusxalaş"} composeLabel={locale === "de" ? "Schreiben" : "Xat yoziş"} copiedLabel={locale === "de" ? "Kopiert" : "Nusxalandi"} copyFailedLabel={locale === "de" ? "Kopieren fehlgeschlagen" : "Nusxalab bölmadi"} />}
                </div>
              </section>
              {(extra?.manager || extra?.owner || founders.rows.length > 0) && (
                <section className={styles.infoSection}>
                  <h2 className={styles.sectionHeading}>{locale === "de" ? "Verantwortliche" : "Mas’ullar"}</h2>
                  <div className={styles.people}>
                    {extra?.manager && (
                      <div className={styles.person}><span className={styles.personRole}>{locale === "de" ? "Leitung" : "Rahbar"}</span><strong>{extra.manager}</strong></div>
                    )}
                    {extra?.owner && (
                      <div className={styles.person}><span className={styles.personRole}>{locale === "de" ? "Gründer" : "Asosçi"}</span><strong>{extra.owner}</strong></div>
                    )}
                    {founders.rows.map(founder => (
                      <Link key={founder.slug} href={`/specialists/${founder.slug}`} className={styles.personLink}>
                        <div className={styles.personIdentity}>
                          {founder.avatar_url?.startsWith("/images/specialists/")
                            ? <Image src={founder.avatar_url} alt="" width={44} height={44} className={styles.avatar} />
                            : <span className={styles.avatarFallback} aria-hidden="true"><Building2 size={20} /></span>}
                          <div><span className={styles.personRole}>{locale === "de" ? "Gründer" : "Asosçi"}</span><strong>{founder.name}</strong></div>
                        </div>
                        <ArrowUpRight size={18} aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </section>
              )}
              {!!extra?.branches?.length && (
                <section className={styles.infoSection}>
                  <h2 className={styles.sectionHeading}>{locale === "de" ? "Standorte" : "Filiallar"}</h2>
                  <div className={styles.branches}>
                    {extra.branches.map(branch => (
                      <div key={branch.name} className={styles.branch}>
                        <h3>{branch.name}</h3>
                        <PlaceAddressPopover address={branch.address} locale={locale} />
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
            {address && (
              <section className={styles.mapSection}>
                <h2 className={styles.sectionHeading}>{locale === "de" ? "Standort" : "Manzil"}</h2>
                <PlaceMiniMap
                  query={mapQuery}
                  mapLink={mapLink}
                  title={locale === "de" ? `Karte: ${place.name}` : `${place.name} xaritasi`}
                  openLabel={mapLabel}
                  zoomInLabel={locale === "de" ? "Vergrößern" : "Yaqinlaştiriş"}
                  zoomOutLabel={locale === "de" ? "Verkleinern" : "Uzoqlaştiriş"}
                />
                <p className={styles.mapAddress}>{address}</p>
              </section>
            )}
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
