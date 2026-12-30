import type {
  Metadata,
} from "next";
import type {
  ReactNode,
} from "react";
import { getLocale } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import {
  adminGuideCategorySlugs,
  getAdminGuideArticles,
  type AdminGuideArticleStatus,
  type AdminGuideCategorySlug,
} from "@/lib/guide/admin-guide-repository";

import {
  updateGuideFeaturedAction,
  updateGuideStatusAction,
} from "./actions";

export const dynamic =
  "force-dynamic";

export const metadata: Metadata = {
  title:
    "Guide Admin | UzDe",
  robots: {
    index: false,
    follow: false,
  },
};

const copy = {
  uz: {
    eyebrow:
      "UZDE · QÖLLANMA",
    title:
      "Qöllanmalarni boşqariş",
    description:
      "Maqolalarni yarating, tahrirlang va naşr qiling.",
    back:
      "Admin panelga qaytiş",
    publicPage:
      "Qöllanmalar",
    create:
      "Yangi qöllanma",
    edit:
      "Tahrirlaş",
    publish:
      "Naşr qiliş",
    unpublish:
      "Qoralamaga qaytariş",
    archive:
      "Arxivlaş",
    restore:
      "Qoralamaga tiklaş",
    featuredOn:
      "Tanlangan qiliş",
    featuredOff:
      "Tanlangandan oliş",
    total:
      "Jami",
    drafts:
      "Qoralama",
    published:
      "Naşr qilingan",
    archived:
      "Arxivlangan",
    featured:
      "Tanlangan",
    technicalDetails: "Texnik ma’lumotlar",
    topics: "Mavzular",
    topicCount: (count: number) => `${count} ta mavzu`,
    backToTopics: "Barcha mavzularga qaytiş",
    articleCount: (count: number) => `${count} ta qöllanma`,
    emptyTitle:
      "Qöllanmalar mavjud emas",
    emptyDescription:
      "Yangi maqola yarating va qoralama sifatida saqlang.",
    category:
      "Kategoriya",
    slug:
      "Slug",
    legacyId:
      "Legacy ID",
    reviewed:
      "Oxirgi tekşiruv",
    updated:
      "Yangilangan",
    statuses: {
      draft:
        "Qoralama",
      published:
        "Naşr qilingan",
      archived:
        "Arxivlangan",
    },
    categories: {
      "coming-to-germany":
        "Germaniyaga keliş",
      visas:
        "Vizalar",
      family:
        "Oila birlaştiriş",
      invitation:
        "Mehmonga çaqiriş",
      "embassy-and-appointments":
        "Elçixona va termin",
      documents:
        "Hujjatlar",
      "language-and-certificates":
        "Til va sertifikatlar",
      education:
        "Ta’lim",
      "work-and-career":
        "Iş va karyera",
      "after-arrival":
        "Kelgandan keyin",
      recognition:
        "Kasblarni tan oliş",
      integration:
        "Integratsiya",
      "transport-and-driving":
        "Transport va haydovçilik",
      "housing-and-living":
        "Uy-joy va yaşaş",
      "travel-and-customs":
        "Sayohat va bojxona",
    },
  },

  de: {
    eyebrow:
      "UZDE · ADMIN · DEUTSCHLAND-RATGEBER",
    title:
      "Guide-Artikel verwalten",
    description:
      "Artikel erstellen, bearbeiten und veröffentlichen.",
    back:
      "Zur Admin-Übersicht",
    publicPage:
      "Öffentlicher Guide",
    create:
      "Neuen Guide-Artikel erstellen",
    edit:
      "Bearbeiten",
    publish:
      "Veröffentlichen",
    unpublish:
      "Als Entwurf setzen",
    archive:
      "Archivieren",
    restore:
      "Als Entwurf wiederherstellen",
    featuredOn:
      "Hervorheben",
    featuredOff:
      "Hervorhebung entfernen",
    total:
      "Gesamt",
    drafts:
      "Entwürfe",
    published:
      "Veröffentlicht",
    archived:
      "Archiviert",
    featured:
      "Hervorgehoben",
    technicalDetails: "Technische Details",
    topics: "Themen",
    topicCount: (count: number) => `${count} ${count === 1 ? "Thema" : "Themen"}`,
    backToTopics: "Zurück zu allen Themen",
    articleCount: (count: number) => `${count} Ratgeber`,
    emptyTitle:
      "Keine Guide-Artikel in PostgreSQL",
    emptyDescription:
      "Erstellen Sie einen neuen Guide-Artikel und speichern Sie ihn als Entwurf in PostgreSQL.",
    category:
      "Kategorie",
    slug:
      "Slug",
    legacyId:
      "Legacy-ID",
    reviewed:
      "Zuletzt geprüft",
    updated:
      "Aktualisiert",
    statuses: {
      draft:
        "Entwurf",
      published:
        "Veröffentlicht",
      archived:
        "Archiviert",
    },
    categories: {
      "coming-to-germany":
        "Nach Deutschland kommen",
      visas:
        "Visa",
      family:
        "Familiennachzug",
      invitation:
        "Besuch einladen",
      "embassy-and-appointments":
        "Botschaft und Termine",
      documents:
        "Dokumente",
      "language-and-certificates":
        "Sprache und Zertifikate",
      education:
        "Bildung",
      "work-and-career":
        "Arbeit und Karriere",
      "after-arrival":
        "Nach der Ankunft",
      recognition:
        "Berufsanerkennung",
      integration:
        "Integration",
      "transport-and-driving":
        "Verkehr & Führerschein",
      "housing-and-living":
        "Wohnen",
      "travel-and-customs":
        "Reisen & Zoll",
    },
  },
} as const;

type AppLocale =
  | "uz"
  | "de";

function formatDate(
  value: string,
  locale: AppLocale,
): string {
  return new Intl.DateTimeFormat(
    locale === "uz"
      ? "uz-UZ"
      : "de-DE",
    {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    },
  ).format(
    new Date(
      `${value}T12:00:00`,
    ),
  );
}

function formatDateTime(
  value: string,
  locale: AppLocale,
): string {
  return new Intl.DateTimeFormat(
    locale === "uz"
      ? "uz-UZ"
      : "de-DE",
    {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    },
  ).format(
    new Date(value),
  );
}

function getStatusClasses(
  status: AdminGuideArticleStatus,
): string {
  if (
    status === "published"
  ) {
    return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300";
  }

  if (
    status === "archived"
  ) {
    return "border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300";
  }

  return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300";
}

function StatusButton({
  articleId,
  targetStatus,
  children,
  tone = "neutral",
}: {
  articleId: string;
  targetStatus: AdminGuideArticleStatus;
  children: ReactNode;
  tone?:
    | "neutral"
    | "primary"
    | "danger";
}) {
  const className =
    tone === "primary"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/15"
      : tone === "danger"
        ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/15"
        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800";

  return (
    <form
      action={
        updateGuideStatusAction
      }
    >
      <input
        type="hidden"
        name="articleId"
        value={articleId}
      />

      <input
        type="hidden"
        name="targetStatus"
        value={targetStatus}
      />

      <button
        type="submit"
        className={`inline-flex min-h-10 items-center justify-center rounded-xl border px-4 py-2 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${className}`}
      >
        {children}
      </button>
    </form>
  );
}

function FeaturedButton({
  articleId,
  enabled,
  children,
}: {
  articleId: string;
  enabled: boolean;
  children: ReactNode;
}) {
  return (
    <form
      action={
        updateGuideFeaturedAction
      }
    >
      <input
        type="hidden"
        name="articleId"
        value={articleId}
      />

      <input
        type="hidden"
        name="enabled"
        value={
          enabled
            ? "false"
            : "true"
        }
      />

      <button
        type="submit"
        className={
          enabled
            ? "inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:focus-visible:ring-offset-slate-900"
            : "inline-flex min-h-10 items-center justify-center rounded-xl border border-violet-200 bg-violet-50 px-4 py-2 text-sm font-bold text-violet-700 transition hover:bg-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-300 dark:hover:bg-violet-500/15 dark:focus-visible:ring-offset-slate-900"
        }
      >
        {children}
      </button>
    </form>
  );
}

export default async function AdminGuidePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const locale =
    await getLocale();

  const appLocale: AppLocale =
    locale === "de"
      ? "de"
      : "uz";

  await requireAdmin(
    appLocale,
  );

  const currentCopy =
    appLocale === "de"
      ? copy.de
      : copy.uz;

  const { category } = await searchParams;
  const selectedCategory = adminGuideCategorySlugs.find(
    (slug) => slug === category,
  );
  const articles = await getAdminGuideArticles();

  // Share the repository's category order with both locales and count all
  // admin-visible records, including drafts and archived articles.
  const categoryArticles = new Map(
    adminGuideCategorySlugs.map(
      (slug) => [slug, articles.filter((article) => article.categorySlug === slug)] as const,
    ),
  );
  const visibleArticles = selectedCategory
    ? categoryArticles.get(selectedCategory) ?? []
    : [];

  const draftCount =
    articles.filter(
      (article) =>
        article.status === "draft",
    ).length;

  const publishedCount =
    articles.filter(
      (article) =>
        article.status === "published",
    ).length;

  const archivedCount =
    articles.filter(
      (article) =>
        article.status === "archived",
    ).length;

  const featuredCount =
    articles.filter(
      (article) =>
        article.featured,
    ).length;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 dark:bg-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                {currentCopy.title}
              </h1>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/admin"
                className="inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:focus-visible:ring-offset-slate-900"
              >
                {currentCopy.back}
              </Link>

              <Link
                href="/guide"
                className="inline-flex min-h-10 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 px-4 text-sm font-bold text-teal-700 transition hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 dark:border-teal-500/20 dark:bg-teal-500/10 dark:text-teal-300 dark:hover:bg-teal-500/15 dark:focus-visible:ring-offset-slate-900"
              >
                {currentCopy.publicPage}
              </Link>

              <Link
                href="/admin/guide/new"
                className="inline-flex min-h-10 items-center justify-center rounded-xl bg-slate-950 px-4 text-sm font-semibold text-white! transition hover:bg-slate-800 dark:bg-white dark:text-slate-950! dark:hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
              >
                {currentCopy.create}
              </Link>
            </div>
          </div>
        </header>

        <section className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {[
            {
              label:
                currentCopy.total,
              value:
                articles.length,
            },
            {
              label:
                currentCopy.drafts,
              value:
                draftCount,
            },
            {
              label:
                currentCopy.published,
              value:
                publishedCount,
            },
            {
              label:
                currentCopy.archived,
              value:
                archivedCount,
            },
            {
              label:
                currentCopy.featured,
              value:
                featuredCount,
            },
          ].map(
            (item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 sm:p-4"
              >
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  {item.label}
                </p>

                <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-slate-950 dark:text-white">
                  {item.value}
                </p>
              </div>
            ),
          )}
        </section>

        <section className="mt-6" aria-labelledby="guide-admin-topics-title">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 id="guide-admin-topics-title" className="text-xl font-semibold text-slate-950 dark:text-white">
              {selectedCategory ? currentCopy.categories[selectedCategory] : currentCopy.topics}
            </h2>
            {selectedCategory ? (
              <Link
                href="/admin/guide"
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
              >
                <span aria-hidden="true">←</span> {currentCopy.backToTopics}
              </Link>
            ) : (
              <span className="text-sm tabular-nums text-slate-500 dark:text-slate-400">
                {currentCopy.topicCount(adminGuideCategorySlugs.length)}
              </span>
            )}
          </div>

          {!selectedCategory ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {adminGuideCategorySlugs.map((slug) => (
                <Link
                  key={slug}
                  href={`/admin/guide?category=${slug}`}
                  className="group flex min-h-28 min-w-0 flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-teal-400 hover:bg-teal-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-500/60 dark:hover:bg-slate-800"
                >
                  <h3 className="break-words text-base font-semibold leading-snug text-slate-950 dark:text-white sm:text-lg">
                    {currentCopy.categories[slug]}
                  </h3>
                  <span className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold tabular-nums text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">
                      {currentCopy.articleCount(categoryArticles.get(slug)?.length ?? 0)}
                    </span>
                    <span aria-hidden="true" className="text-lg text-teal-600 transition-transform group-hover:translate-x-0.5 dark:text-teal-400">↗</span>
                  </span>
                </Link>
              ))}
            </div>
          ) : visibleArticles.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900 sm:p-12">
              <h2 className="text-xl font-semibold text-slate-950 dark:text-white">
                {currentCopy.emptyTitle}
              </h2>

              <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-400">
                {currentCopy.emptyDescription}
              </p>
            </div>
          ) : (
            <div className="grid gap-2">
              <p className="mb-1 text-sm tabular-nums text-slate-500 dark:text-slate-400">
                {currentCopy.articleCount(visibleArticles.length)}
              </p>
              {visibleArticles.map(
                (article) => (
                  <article
                    key={article.id}
                    className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${getStatusClasses(
                              article.status,
                            )}`}
                          >
                            {
                              currentCopy.statuses[
                                article.status
                              ]
                            }
                          </span>

                          <span className="inline-flex rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700 dark:border-teal-500/20 dark:bg-teal-500/10 dark:text-teal-300">
                            {
                              currentCopy.categories[
                                article.categorySlug as AdminGuideCategorySlug
                              ]
                            }
                          </span>

                          {article.featured && (
                            <span className="inline-flex rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-300">
                              {currentCopy.featured}
                            </span>
                          )}
                        </div>

                        <h3 className="mt-2 break-words text-base font-semibold leading-snug text-slate-950 dark:text-white sm:text-lg">
                          {appLocale === "de"
                            ? article.titleDe
                            : article.titleUz}
                        </h3>
                      </div>

                      <div className="flex min-w-0 flex-wrap gap-2 xl:max-w-[58%] xl:justify-end">
                        <Link
                          href={`/admin/guide/${article.id}/edit`}
                          className="inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-800 transition hover:border-teal-200 hover:text-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-teal-500/30 dark:hover:text-teal-300 dark:focus-visible:ring-offset-slate-900"
                        >
                          {currentCopy.edit}
                        </Link>

                        {article.status === "draft" && (
                          <>
                            <StatusButton
                              articleId={article.id}
                              targetStatus="published"
                              tone="primary"
                            >
                              {currentCopy.publish}
                            </StatusButton>

                            <StatusButton
                              articleId={article.id}
                              targetStatus="archived"
                              tone="danger"
                            >
                              {currentCopy.archive}
                            </StatusButton>
                          </>
                        )}

                        {article.status === "published" && (
                          <>
                            <FeaturedButton
                              articleId={article.id}
                              enabled={article.featured}
                            >
                              {article.featured
                                ? currentCopy.featuredOff
                                : currentCopy.featuredOn}
                            </FeaturedButton>

                            <StatusButton
                              articleId={article.id}
                              targetStatus="draft"
                            >
                              {currentCopy.unpublish}
                            </StatusButton>

                            <StatusButton
                              articleId={article.id}
                              targetStatus="archived"
                              tone="danger"
                            >
                              {currentCopy.archive}
                            </StatusButton>
                          </>
                        )}

                        {article.status === "archived" && (
                          <StatusButton
                            articleId={article.id}
                            targetStatus="draft"
                          >
                            {currentCopy.restore}
                          </StatusButton>
                        )}
                      </div>
                    </div>

                    <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <div className="flex flex-wrap items-baseline gap-1">
                        <dt>{currentCopy.reviewed}:</dt>
                        <dd className="font-medium tabular-nums text-slate-700 dark:text-slate-300">
                          {formatDate(article.lastReviewedAt, appLocale)}
                        </dd>
                      </div>
                      <div className="flex flex-wrap items-baseline gap-1">
                        <dt>{currentCopy.updated}:</dt>
                        <dd className="font-medium tabular-nums text-slate-700 dark:text-slate-300">
                          {formatDateTime(article.updatedAt, appLocale)}
                        </dd>
                      </div>
                    </dl>

                    <details className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      <summary className="w-fit cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500">
                        {currentCopy.technicalDetails}
                      </summary>
                      <dl className="mt-2 grid gap-2 rounded-lg bg-slate-50 p-3 dark:bg-slate-950 sm:grid-cols-2">
                        <div className="min-w-0">
                          <dt>{currentCopy.slug}</dt>
                          <dd className="mt-1 break-all font-mono text-slate-700 dark:text-slate-300">{article.slug}</dd>
                        </div>
                        <div className="min-w-0">
                          <dt>{currentCopy.legacyId}</dt>
                          <dd className="mt-1 break-all font-mono text-slate-700 dark:text-slate-300">{article.legacyId}</dd>
                        </div>
                      </dl>
                    </details>
                  </article>
                ),
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
