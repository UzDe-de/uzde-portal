import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import Footer from "../../components/Footer";
import SectionPromo from "../../components/SectionPromo";
import Header from "../../components/Header";
import NewsCard from "../../components/cards/NewsCard";
import {
  getPublishedNews,
  getNewsroomFeaturedSlug,
  type PublicNewsLocale,
} from "../../lib/news/public-news-repository";

export const dynamic =
  "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale =
    await getLocale();

  const t =
    await getTranslations(
      "NewsPage.metadata",
    );

  const title =
    t("title");

  const description =
    t("description");

  const canonicalUrl =
    `/${locale}/news`;

  return {
    title,
    description,
    alternates: {
      canonical:
        canonicalUrl,
      languages: {
        uz: "/uz/news",
        de: "/de/news",
      },
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName:
        "UzDe",
      locale:
        locale === "de"
          ? "de_DE"
          : "uz_UZ",
      type: "website",
    },
  };
}

export default async function NewsPage() {
  const locale =
    await getLocale();

  const appLocale: PublicNewsLocale =
    locale === "de"
      ? "de"
      : "uz";

  const allNews = await getPublishedNews(appLocale);
  const newsroomSlug = await getNewsroomFeaturedSlug();
  const lead = allNews.find((item) => item.slug === newsroomSlug)
    ?? allNews.find((item) => Boolean(item.imageUrl || item.slug === "vatandoshlar-de-endi-uzde"))
    ?? allNews[0];
  const remaining = allNews.filter((item) => item.slug !== lead?.slug);
  const latest = remaining.slice(0, 2);
  const earlier = remaining.slice(latest.length);
  const de = appLocale === "de";

  return (
    <>
      <Header />

      <main className="page-main uzde-newsroom-page uzde-newsroom-editorial !text-slate-950 dark:!text-white">
        <div className="mx-auto w-full max-w-[var(--uzde-layout-width)] px-4 sm:px-6 lg:px-8 2xl:px-10">
          <header className="pt-8 pb-7 text-center sm:pt-9 sm:pb-8 lg:pt-10 lg:pb-9">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700 dark:text-[#55d6c5]">UZDE / {de ? "NACHRICHTEN" : "YANGILIKLAR"}</p>
            <h1 className="mx-auto mt-4 max-w-full text-[clamp(2.75rem,8.8vw,8.25rem)] font-semibold leading-[1.02] tracking-[-0.015em] [overflow-wrap:anywhere]">{de ? "Nachrichten." : "Yangiliklar."}</h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300 sm:mt-5 sm:text-lg">{de ? "Wichtige Ereignisse. Verlässliche Informationen. Neue Chancen." : "Muhim voqealar. Işonçli ma’lumotlar. Yangi imkoniyatlar."}</p>
          </header>
          {lead && (
            <section aria-labelledby="newsroom-lead-heading" className="border-b border-slate-200 pt-0 pb-6 dark:border-slate-800 sm:pb-12">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">UZDE / {de ? "TITELTHEMA" : "ASOSIY MAVZU"}</p>
              <Link href={`/news/${lead.slug}`} className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500">
                {(lead.imageUrl || lead.slug === "vatandoshlar-de-endi-uzde") ? (
                  <div className="relative aspect-[16/9] overflow-hidden bg-slate-100 dark:bg-slate-900">
                    <Image src={lead.slug === "vatandoshlar-de-endi-uzde" ? "/images/news/uzde-rebranding-2026.webp" : lead.imageUrl!} alt={lead.title} fill priority sizes="(min-width: 2560px) 2480px, (min-width: 1536px) calc(100vw - 80px), (min-width: 1024px) calc(100vw - 64px), (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)" className="object-contain object-center" />
                  </div>
                ) : (
                  <div className="flex aspect-[16/8] items-end bg-slate-100 p-8 dark:bg-slate-900"><span className="text-xs font-semibold uppercase tracking-widest text-slate-500">UZDE / EDITORIAL</span></div>
                )}
                <div className="relative mt-4 sm:mt-6 sm:flex sm:items-start sm:justify-between sm:gap-6">
                  <div className="min-w-0 flex-1 max-w-4xl lg:max-w-[76rem] min-[2560px]:max-w-[112rem]">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 max-sm:pr-8 max-sm:text-[11px]">{lead.category}</p>
                    <h2 id="newsroom-lead-heading" className="mt-2 text-[clamp(1.25rem,5.6vw,1.5rem)] font-semibold leading-[1.24] tracking-[-0.025em] max-sm:[overflow-wrap:anywhere] sm:mt-3 sm:text-balance sm:text-4xl sm:leading-tight sm:tracking-[-0.045em] lg:text-5xl">{lead.title}</h2>
                    <p className="mt-2 max-w-3xl text-[15px] leading-6 text-slate-600 dark:text-slate-300 sm:mt-4 sm:text-lg sm:leading-7 lg:max-w-[64rem] min-[2560px]:max-w-[84rem]">{lead.excerpt}</p>
                  </div>
                  <ArrowUpRight aria-hidden="true" className="size-5 shrink-0 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 max-sm:absolute max-sm:right-0 max-sm:top-0 sm:mt-1 sm:size-6" />
                </div>
              </Link>
            </section>
          )}
          {latest.length > 0 && (
            <section aria-labelledby="newsroom-latest-heading" className="py-6 sm:py-14">
              <h2 id="newsroom-latest-heading" className="mb-4 text-sm font-semibold uppercase tracking-[0.14em] sm:mb-7">{de ? "NEUESTE NACHRICHTEN" : "SÖNGGI YANGILIKLAR"}</h2>
              <div className="grid items-stretch gap-4 sm:grid-cols-2 sm:gap-8">
                {latest.map((item, index) => <NewsCard key={item.slug} item={item} index={index} catalog newsroom />)}
              </div>
              {earlier.length > 0 && (
                <div className="mt-4 grid items-stretch gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-7 lg:grid-cols-3">
                  {earlier.map((item, index) => <NewsCard key={item.slug} item={item} index={index + latest.length} catalog newsroom />)}
                </div>
              )}
            </section>
          )}
          {!lead && (
            <p className="py-8 text-sm text-slate-500 dark:text-slate-400">{de ? "Derzeit sind keine Beiträge vorhanden." : "Hozircha yangiliklar mavjud emas."}</p>
          )}
        </div>
      </main>

      <SectionPromo target="guide" variant="compact" />

      <Footer variant="editorial" />
    </>
  );
}
