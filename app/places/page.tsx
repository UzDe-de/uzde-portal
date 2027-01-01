import type { Metadata } from "next";
import Image from "next/image";
import { Inter_Tight } from "next/font/google";
import styles from "./PlacesEditorial.module.css";
import { ArrowDown, ArrowUpRight, Mail, Send, MapPin, Building2, GraduationCap, Stethoscope, UtensilsCrossed } from "lucide-react";
import { getLocale } from "next-intl/server";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { listPublicPlaces, placeCategories } from "@/lib/places/places-repository";
import PlacesFilters from "@/components/places/PlacesFilters";
import PremiumEntryLink from "@/components/premium/PremiumEntryLink";
import { Link } from "@/i18n/navigation";
import { imprint } from "@/data/legal/imprint";
const editorialFont = Inter_Tight({ subsets: ["latin", "latin-ext"], weight: "600", display: "swap", variable: "--places-heading-font" });
export const dynamic="force-dynamic";
const labels = {
  uz: {
    title: "Biznes va taşkilotlar",
    subtitle: "Germaniyada faoliyat yuritayotgan vatandoş tadbirkorlarning biznes va taşkilotlarini keng jamoatçilikka tanitamiz, ularning rivojlanişini qöllab-quvvatlaymiz. Özingizga yaqin korxona va xizmatlarni toping.",
    contactAction: "Taşkilot qöşiş",
    contactTitle: "Biznesingizni UzDe’da taniting.",
    contactDescription: "Germaniyada faoliyat yuritayotgan tadbirkor yoki taşkilot vakilimisiz? Biznesingizni röyxatga qöşiş uçun biz bilan boğlaning.",
    contactFieldsTitle: "Bizga nimalarni yuboriş kerak?",
    contactFields: [
      "Taşkilot nomi va faoliyat yönalişi",
      "Şahar, manzil va qisqa tavsif",
      "Veb-sayt yoki ijtimoiy tarmoq havolasi (mavjud bölsa)",
      "Aloqa ma’lumotlari; logotip (mavjud bölsa)",
    ],
    contactEmailAction: "E-mail orqali murojaat",
    contactTelegramAction: "Telegram orqali murojaat",
    emailSubject: "UzDe. — Taşkilot qöşiş",
    emailGreeting: "Assalomu alaykum, UzDe jamoasi!\nTaşkilotimizni UzDe röyxatiga qöşişni istaymiz.",
    empty: "Hozirça mos joylar topilmadi.",
    count: "ta joy",
    cats: {
      restaurant: "Restoran va kafe", hotel: "Mehmonxona", shop: "Dökon",
      service: "Xizmat", organization: "Taşkilot", other: "Boşqa",
    },
  },
  de: {
    title: "Unternehmen & Organisationen",
    subtitle: "Unser Ziel ist es, die Unternehmen und Organisationen der usbekischen Community in Deutschland sichtbarer zu machen und zu unterstützen. Entdecke Betriebe und Dienstleistungen in deiner Nähe.",
    contactAction: "Eintrag anfragen",
    contactTitle: "Mach dein Unternehmen auf UzDe sichtbar.",
    contactDescription: "Du führst ein Unternehmen oder vertrittst eine Organisation in Deutschland? Kontaktiere uns, um einen Eintrag in unserem Verzeichnis anzufragen.",
    contactFieldsTitle: "Welche Informationen benötigen wir?",
    contactFields: [
      "Name und Tätigkeitsbereich",
      "Stadt, Adresse und Kurzbeschreibung",
      "Website oder Social-Media-Link (falls vorhanden)",
      "Kontaktdaten; Logo (falls vorhanden)",
    ],
    contactEmailAction: "Per E-Mail anfragen",
    contactTelegramAction: "Per Telegram anfragen",
    emailSubject: "UzDe. — Eintrag im Unternehmensverzeichnis",
    emailGreeting: "Hallo UzDe-Team!\nWir möchten einen Eintrag in eurem Verzeichnis anfragen.",
    empty: "Noch keine passenden Orte gefunden.",
    count: "Orte",
    cats: {
      restaurant: "Restaurant & Café", hotel: "Hotel", shop: "Geschäft",
      service: "Dienstleistung", organization: "Organisation", other: "Sonstige",
    },
  },
} as const;
export async function generateMetadata(): Promise<Metadata> {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  return {
    title: `${labels[locale].title} | UzDe`,
    description: labels[locale].subtitle,
    alternates: { canonical: `/${locale}/places`, languages: { uz: "/uz/places", de: "/de/places" } },
  };
}

export default async function PlacesPage({ searchParams }: {
  searchParams: Promise<{ q?: string; category?: string; city?: string; location?: string; locationId?: string }>;
}) {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const t = labels[locale];
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const category = placeCategories.find(c => c === params.category);
  const location = typeof params.location === "string" ? params.location.trim().slice(0, 100) : "";
  const locationId = typeof params.locationId === "string" && /^\d{1,18}$/.test(params.locationId) ? params.locationId : "";
  const places = await listPublicPlaces(locale, { q, category, location, locationId });
  const emailBody = [t.emailGreeting, "", ...t.contactFields.map(field => `${field}: `), ""].join("\r\n");
  const contactHref = `mailto:${imprint.email}?subject=${encodeURIComponent(t.emailSubject)}&body=${encodeURIComponent(emailBody)}`;
  return (
    <div className={`${styles.surface} ${editorialFont.variable}`}>
      <Header />
      <main className={styles.page}>
        <section className={styles.hero} aria-labelledby="places-title">
          <div className={styles.heroCopy}>
            <h1 id="places-title" className={styles.heading}>{t.title}</h1>
            <p className={styles.intro}>{t.subtitle}</p>
            <a href="#places-contact" className={styles.heroAction}>
              {t.contactAction}<ArrowDown size={18} aria-hidden="true" />
            </a>
          </div>
          <div className={styles.heroVisual}>
            <Image
              src="/images/places/places-abstract-editorial.webp"
              alt=""
              fill
              unoptimized
              className={styles.heroImage}
              priority
            />
          </div>
        </section>
        <PlacesFilters locale={locale} q={q} category={category ?? ""} location={location} locationId={locationId} />
        <section aria-label={locale === "de" ? "Unternehmen und Organisationen" : "Biznes va taşkilotlar"}>
          <div className={styles.resultsBar}>
            <p role="status" className={styles.resultCount}><strong>{places.length}</strong> {locale === "de" && places.length === 1 ? "Ort" : t.count}</p>
            <PremiumEntryLink context="organization" className={styles.premiumLink}>
              UzDe. Premium <ArrowUpRight size={16} aria-hidden="true" />
            </PremiumEntryLink>
          </div>
          {places.length === 0 ? (
            <p className={styles.empty}>{t.empty}</p>
          ) : (
            <div className={styles.grid}>
              {places.map((p) => {
                const categoryName = p.categoryLabel || t.cats[p.category];
                const CategoryIcon =
                  p.category === "restaurant" ? UtensilsCrossed :
                  p.slug === "polar-dent" ? Stethoscope :
                  p.slug === "bildung-beruf" ? GraduationCap : Building2;
                const logoSrc = (p.slug === "marakand-restaurant" ? "/images/places/marakand-restaurant-transparent.webp" : p.logoPath) || (p.slug === "taste-of-samarkand" ? "/images/places/taste-of-samarkand.webp" : null);
                return (
                  <article key={p.slug} className={styles.card}>
                    <Link href={`/places/${p.slug}`} className={styles.cardLink}>
                      <div className={styles.cardTop}>
                        <span className={styles.category}><CategoryIcon size={16} aria-hidden="true" />{categoryName}</span>
                        {logoSrc ? (
                          <div className={styles.cardLogo} data-logo-theme={p.slug === "marakand-restaurant" ? "dark" : p.slug === "dill-vegan" ? "dill" : undefined}>
                            <Image unoptimized={logoSrc.startsWith("/api/")} src={logoSrc} alt="" fill sizes="112px" className={styles.logoImage} />
                          </div>
                        ) : (
                          <Building2 size={26} className={styles.logoFallback} aria-hidden="true" />
                        )}
                      </div>
                      <h2 className={styles.cardTitle}>{p.name}</h2>
                      <p className={styles.cardLocation}><MapPin size={16} aria-hidden="true" /><span>{p.city} · {p.state}</span></p>
                      <div className={styles.cardBottom}>
                        <span>{locale === "de" ? "Mehr erfahren" : "Batafsil köriş"}</span>
                        <ArrowUpRight size={20} aria-hidden="true" />
                      </div>
                    </Link>
                  </article>
                );
              })}
            </div>
          )}
        </section>
        <section id="places-contact" className={styles.contactSection} aria-labelledby="places-contact-title">
          <div className={styles.contactCopy}>
            <h2 id="places-contact-title" className={styles.contactHeading}>{t.contactTitle}</h2>
            <p className={styles.contactDescription}>{t.contactDescription}</p>
          </div>
          <div className={styles.contactDetails}>
            <h3 className={styles.contactFieldsTitle}>{t.contactFieldsTitle}</h3>
            <ul className={styles.contactFields}>
              {t.contactFields.map(field => <li key={field}>{field}</li>)}
            </ul>
            <div className={styles.contactActions}>
              <div className={styles.contactChannel}>
                <a href={contactHref} className={styles.contactAction}>
                  <Mail size={18} aria-hidden="true" />
                  <span>{t.contactEmailAction}</span>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </a>
                <p className={styles.contactHint}>{imprint.email}</p>
              </div>
              <div className={styles.contactChannel}>
                <a
                  href="https://t.me/UzDeAppBot"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.contactAction}
                  aria-describedby="places-telegram-hint"
                >
                  <Send size={18} aria-hidden="true" />
                  <span>{t.contactTelegramAction}</span>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </a>
                <p id="places-telegram-hint" className={styles.contactHint}>@UzDeAppBot</p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
