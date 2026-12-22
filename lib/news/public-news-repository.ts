import { cache } from "react";
import { getNewsContentTypeLabel } from "@/lib/news/content-types";

import { getDb } from "@/lib/db";
import type {
  ContentType,
  NewsItem,
} from "@/types/news";

export type PublicNewsLocale =
  | "uz"
  | "de";

type PublishedNewsSummaryRow = {
  id: string;
  slug: string;
  title_uz: string;
  title_de: string;
  excerpt_uz: string;
  excerpt_de: string;
  category_uz: string;
  category_de: string;
  content_type: string;
  reading_time_uz: string;
  reading_time_de: string;
  content_uz: string[];
  content_de: string[];
  source_name_uz: string;
  source_name_de: string;
  source_url: string;
  source_language_uz: string;
  source_language_de: string;
  location_uz: string | null;
  location_de: string | null;
  verified_at: string | Date;
  published_at: string | Date | null;
  updated_at: string | Date;
  featured: boolean;
  image_url: string | null;
  author_name: string | null;
  view_count: string | number;
};

type PublishedNewsDetailRow = PublishedNewsSummaryRow;

function getLocalizedContentType(contentType: string, locale: PublicNewsLocale): ContentType {
  return getNewsContentTypeLabel(contentType, locale);
}

function toDateTimeString(
  value: string | Date,
): string {
  return value instanceof Date
    ? value.toISOString()
    : value;
}

function toDateOnlyString(
  value: string | Date,
): string {
  return toDateTimeString(
    value,
  ).slice(0, 10);
}

function toSafeNumericId(
  value: string,
): number {
  const databaseId =
    Number.parseInt(
      value,
      10,
    );

  return Number.isSafeInteger(
    databaseId,
  )
    ? databaseId
    : 0;
}

function calculateReadingTime(content: string[], locale: PublicNewsLocale): string {
  const words = content.join(" ").replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 225));
  return locale === "de" ? `${minutes} Min.` : `${minutes} daqiqa`;
}

function toPublicNewsSummary(
  row: PublishedNewsSummaryRow,
  locale: PublicNewsLocale,
): NewsItem {
  return {
    id: toSafeNumericId(
      row.id,
    ),
    slug: row.slug,
    title:
      locale === "de"
        ? row.title_de
        : row.title_uz,
    excerpt:
      locale === "de"
        ? row.excerpt_de
        : row.excerpt_uz,
    content: [],
    category:
      locale === "de"
        ? row.category_de
        : row.category_uz,
    contentType:
      getLocalizedContentType(
        row.content_type,
        locale,
      ),
    readingTime:
      (locale === "de" ? row.reading_time_de : row.reading_time_uz)?.trim() ||
      calculateReadingTime(locale === "de" ? row.content_de : row.content_uz, locale),
    verifiedAt:
      toDateOnlyString(
        row.verified_at,
      ),
    publishedAt:
      row.published_at === null
        ? null
        : toDateTimeString(
            row.published_at,
          ),
    updatedAt:
      toDateTimeString(
        row.updated_at,
      ),
    sourceName:
      locale === "de"
        ? row.source_name_de
        : row.source_name_uz,
    sourceUrl:
      row.source_url,
    sourceLanguage:
      locale === "de"
        ? row.source_language_de
        : row.source_language_uz,
    location:
      locale === "de"
        ? row.location_de ??
          undefined
        : row.location_uz ??
          undefined,
    imageUrl: row.image_url,
    authorName: row.author_name,
    featured:
      row.featured,
    viewCount:
      Number(row.view_count),
  };
}

function toPublicNewsDetail(
  row: PublishedNewsDetailRow,
  locale: PublicNewsLocale,
): NewsItem {
  return {
    ...toPublicNewsSummary(
      row,
      locale,
    ),
    content:
      locale === "de"
        ? row.content_de
        : row.content_uz,
  };
}

function hasDatabaseConfiguration(): boolean {
  return Boolean(
    process.env.DATABASE_URL,
  );
}

function canSkipDatabaseDuringBuild(): boolean {
  return (
    !hasDatabaseConfiguration() &&
    process.env.CI === "true"
  );
}

function assertDatabaseAvailable(): void {
  if (
    hasDatabaseConfiguration() ||
    canSkipDatabaseDuringBuild()
  ) {
    return;
  }

  throw new Error(
    "DATABASE_URL is not configured for public News runtime.",
  );
}

const loadPublishedNews =
  cache(
    async (
      locale: PublicNewsLocale,
      limit: number | null,
    ): Promise<NewsItem[]> => {
      assertDatabaseAvailable();

      if (
        canSkipDatabaseDuringBuild()
      ) {
        return [];
      }

      const result =
        await getDb().query<PublishedNewsSummaryRow>(
          `
            SELECT
              id::text,
              slug,
              title_uz,
              title_de,
              excerpt_uz,
              excerpt_de,
              category_uz,
              category_de,
              content_type,
              reading_time_uz,
              reading_time_de,
              content_uz,
              content_de,
              source_name_uz,
              source_name_de,
              source_url,
              source_language_uz,
              source_language_de,
              location_uz,
              location_de,
              verified_at,
              published_at,
              updated_at,
              featured,
              image_url,
              author_name,
              view_count
            FROM news_articles
            WHERE status = 'published'
            ORDER BY
              published_at DESC NULLS LAST,
              id DESC
            ${
              limit === null
                ? ""
                : "LIMIT $1"
            }
          `,
          limit === null
            ? []
            : [limit],
        );

      return result.rows.map(
        (row) =>
          toPublicNewsSummary(
            row,
            locale,
          ),
      );
    },
  );

const loadPublishedNewsBySlug =
  cache(
    async (
      slug: string,
      locale: PublicNewsLocale,
    ): Promise<NewsItem | null> => {
      assertDatabaseAvailable();

      if (
        canSkipDatabaseDuringBuild()
      ) {
        return null;
      }

      const result =
        await getDb().query<PublishedNewsDetailRow>(
          `
            SELECT
              id::text,
              slug,
              title_uz,
              title_de,
              excerpt_uz,
              excerpt_de,
              content_uz,
              content_de,
              category_uz,
              category_de,
              content_type,
              reading_time_uz,
              reading_time_de,
              source_name_uz,
              source_name_de,
              source_url,
              source_language_uz,
              source_language_de,
              location_uz,
              location_de,
              verified_at,
              published_at,
              updated_at,
              featured,
              image_url,
              author_name,
              view_count
            FROM news_articles
            WHERE
              status = 'published'
              AND slug = $1
            LIMIT 1
          `,
          [slug],
        );

      const row =
        result.rows[0];

      return row
        ? toPublicNewsDetail(
            row,
            locale,
          )
        : null;
    },
  );

const loadRelatedPublishedNews =
  cache(
    async (
      slug: string,
      locale: PublicNewsLocale,
      limit: number,
    ): Promise<NewsItem[]> => {
      assertDatabaseAvailable();

      if (
        canSkipDatabaseDuringBuild()
      ) {
        return [];
      }

      const result =
        await getDb().query<PublishedNewsSummaryRow>(
          `
            SELECT
              id::text,
              slug,
              title_uz,
              title_de,
              excerpt_uz,
              excerpt_de,
              category_uz,
              category_de,
              content_type,
              reading_time_uz,
              reading_time_de,
              content_uz,
              content_de,
              source_name_uz,
              source_name_de,
              source_url,
              source_language_uz,
              source_language_de,
              location_uz,
              location_de,
              verified_at,
              published_at,
              updated_at,
              featured,
              image_url,
              author_name,
              view_count
            FROM news_articles
            WHERE
              status = 'published'
              AND slug <> $1
            ORDER BY
              featured DESC,
              verified_at DESC,
              updated_at DESC,
              id DESC
            LIMIT $2
          `,
          [
            slug,
            limit,
          ],
        );

      return result.rows.map(
        (row) =>
          toPublicNewsSummary(
            row,
            locale,
          ),
      );
    },
  );

const loadFeaturedPublishedNews =
  cache(
    async (
      locale: PublicNewsLocale,
    ): Promise<NewsItem | null> => {
      assertDatabaseAvailable();

      if (
        canSkipDatabaseDuringBuild()
      ) {
        return null;
      }

      const result =
        await getDb().query<PublishedNewsSummaryRow>(
          `
            SELECT
              id::text,
              slug,
              title_uz,
              title_de,
              excerpt_uz,
              excerpt_de,
              category_uz,
              category_de,
              content_type,
              reading_time_uz,
              reading_time_de,
              content_uz,
              content_de,
              source_name_uz,
              source_name_de,
              source_url,
              source_language_uz,
              source_language_de,
              location_uz,
              location_de,
              verified_at,
              published_at,
              updated_at,
              featured,
              image_url,
              author_name,
              view_count
            FROM news_articles
            WHERE
              status = 'published'
              AND featured = TRUE
            ORDER BY
              updated_at DESC,
              id DESC
            LIMIT 1
          `,
        );

      const row =
        result.rows[0];

      return row
        ? toPublicNewsSummary(
            row,
            locale,
          )
        : null;
    },
  );

export async function getPublishedNews(
  locale: PublicNewsLocale,
  limit?: number,
): Promise<NewsItem[]> {
  const normalizedLimit =
    typeof limit === "number" &&
    Number.isInteger(limit) &&
    limit > 0
      ? limit
      : null;

  return loadPublishedNews(
    locale,
    normalizedLimit,
  );
}

export async function getPublishedNewsBySlug(
  slug: string,
  locale: PublicNewsLocale,
): Promise<NewsItem | null> {
  return loadPublishedNewsBySlug(
    slug,
    locale,
  );
}

export async function getRelatedPublishedNews(
  slug: string,
  locale: PublicNewsLocale,
  limit = 3,
): Promise<NewsItem[]> {
  const normalizedLimit =
    Number.isInteger(limit) &&
    limit > 0
      ? limit
      : 3;

  return loadRelatedPublishedNews(
    slug,
    locale,
    normalizedLimit,
  );
}

export async function getFeaturedPublishedNews(
  locale: PublicNewsLocale,
): Promise<NewsItem | null> {
  return loadFeaturedPublishedNews(
    locale,
  );
}

/** Newsroom-only selection. Homepage `featured` remains independent. */
export async function getNewsroomFeaturedSlug(): Promise<string | null> {
  assertDatabaseAvailable();
  if (canSkipDatabaseDuringBuild()) return null;
  try {
    const result = await getDb().query<{ slug: string }>(
      `SELECT slug FROM news_articles
       WHERE status = 'published' AND newsroom_featured = TRUE
       LIMIT 1`,
    );
    return result.rows[0]?.slug ?? null;
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "42703") {
      return null;
    }
    throw error;
  }
}
