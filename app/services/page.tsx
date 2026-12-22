import ServicesHero from "../../components/services/ServicesHero";
import { ServicesCategoryProvider } from "../../components/services/ServicesCategoryContext";
import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import ServicesCatalog from "../../components/services/ServicesCatalog";
import { getDb } from "../../lib/db";
import { getPublishedServiceCatalog } from "../../lib/services/professional-service-repository";
import ServicesShareButton from "../../components/services/ServicesShareButton";
import { imprint } from "../../data/legal/imprint";
import { getServiceCategoryImage } from "../../lib/services/featured-services";
import type { SupportedContentLocale } from "../../types/service";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await getLocale()) as SupportedContentLocale;
  return {
    title: locale === "uz" ? "Xizmatlar | UzDe" : "Dienstleistungen | UzDe",
    description: locale === "uz" ? "UzDe xizmatlari: web, biznes, IT, karyera va ta’lim böyiça yeçimlar." : "UzDe Dienstleistungen: digitale Lösungen, IT, Karriere und Bildung.",
    alternates: { canonical: `/${locale}/services`, languages: { uz: "/uz/services", de: "/de/services" } },
  };
}

export default async function ServicesPage({ searchParams }: { searchParams: Promise<{ category?: string | string[] }> }) {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const uz = locale === "uz";
  const groups = await getPublishedServiceCatalog(getDb(), locale);
  const requestedCategory = (await searchParams).category;
  const selectedCategory = typeof requestedCategory === "string" && groups.some((group) => group.id === requestedCategory) ? requestedCategory : null;
  const serviceCount = groups.reduce((count, group) => count + group.items.length, 0);
  const slides = groups.map(({ id, title, summary }) => ({ id, title, summary, image: getServiceCategoryImage(id) }));
  return (
    <><Header />
      <main className="min-h-screen bg-[#F7F7F7] pt-20 text-[#202020] dark:bg-[#111419] dark:text-zinc-100">
        <ServicesCategoryProvider
          key={selectedCategory ?? "default"}
          initialCategory={selectedCategory ?? groups[0]?.id ?? ""}
          initialExpanded={selectedCategory !== null}
        >
          <ServicesHero locale={locale} slides={slides} />
        <section id="services-catalog" aria-labelledby="services-catalog-title" className="scroll-mt-28 border-t border-zinc-300 px-[clamp(16px,3.3vw,112px)] pb-10 pt-5 sm:pb-20 sm:pt-8 dark:border-zinc-700">
          <div className="mx-auto max-w-[var(--uzde-layout-width)]">
            <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-teal-700 dark:text-teal-300">{uz ? `XIZMATLAR / ${serviceCount} YÖNALIŞ` : `DIENSTLEISTUNGEN / ${serviceCount} BEREICHE`}</p>
            <div className="relative">
              <div className="absolute right-0 top-0 z-10 md:hidden">
                <ServicesShareButton locale={locale} />
              </div>
              <h2 id="services-catalog-title" className="mx-auto mt-4 max-w-[calc(100%-3.5rem)] text-center text-[clamp(2rem,8vw,3rem)] font-semibold leading-[1.08] tracking-[-0.05em] sm:mt-5 md:max-w-none sm:text-[clamp(2.5rem,5vw,5rem)] sm:leading-[1.05]">{uz ? "Barça xizmatlar" : "Alle Dienstleistungen"}</h2>
            </div>
            <p className="mx-auto mb-8 mt-4 max-w-[72ch] text-center text-sm leading-6 sm:mb-10 sm:mt-5 sm:text-base sm:leading-7 text-zinc-600 dark:text-zinc-300">{uz ? `Bu ${serviceCount} yönaliş böyiça murojaat yuborişingiz mumkin. Xizmat hajmi va şartlari alohida kelişiladi.` : `Sie können Anfragen zu diesen ${serviceCount} Bereichen stellen. Umfang und Konditionen werden individuell vereinbart.`}</p>
              <ServicesCatalog groups={groups} locale={locale} contactEmail={imprint.email} />
              <section id="services-contact" aria-labelledby="services-contact-title" className="scroll-mt-28 mt-20 border-t border-zinc-300 pb-4 pt-12 dark:border-zinc-700 sm:mt-28 sm:pt-16">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700 dark:text-teal-300">{uz ? "UZDE / BOǴLANIŞ" : "UZDE / KONTAKT"}</p>
                <div className="mt-5 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
                  <div className="max-w-3xl">
                    <h2 id="services-contact-title" className="text-[clamp(2rem,6vw,4rem)] font-semibold leading-[1.1] tracking-[-0.05em]">{uz ? "Loyihangizni birgalikda boşlaymiz." : "Starten wir Ihr Projekt gemeinsam."}</h2>
                    <p className="mt-5 max-w-2xl text-base leading-7 text-zinc-600 dark:text-zinc-300">{uz ? "Web-sayt, IT yeçimlari, karyera yoki hujjatlar böyiça savolingiz bormi? Bizga yozing." : "Fragen zu Websites, IT-Lösungen, Karriere oder Dokumenten? Schreiben Sie uns."}</p>
                  </div>
                  <div className="flex w-full flex-col gap-2 sm:w-auto lg:shrink-0">
                    <a href={`mailto:${imprint.email}?subject=${encodeURIComponent(uz ? "UzDe — Xizmatlar böyiça murojaat" : "UzDe — Anfrage zu Dienstleistungen")}`} className="inline-flex min-h-12 shrink-0 items-center justify-between gap-5 border-b border-teal-700 pb-2 text-sm font-semibold text-teal-800 transition-colors hover:text-teal-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600 dark:border-teal-300 dark:text-teal-300 dark:hover:text-teal-200">{uz ? "Email orqali boǵlaniş" : "Kontakt per E-Mail"}<span aria-hidden="true">↗</span></a>
                    <a href="https://t.me/UzDeAppBot" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 shrink-0 items-center justify-between gap-5 border-b border-teal-700 pb-2 text-sm font-semibold text-teal-800 transition-colors hover:text-teal-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600 dark:border-teal-300 dark:text-teal-300 dark:hover:text-teal-200">{uz ? "Telegram orqali boǵlaniş" : "Kontakt per Telegram"}<span aria-hidden="true">↗</span></a>
                  </div>
                </div>
              </section>
          </div>
        </section>
        </ServicesCategoryProvider>
      </main><Footer /></>
  );
}
