import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";

import { Link } from "@/i18n/navigation";
import { formatNewsDate } from "@/lib/news/format-news-date";
import ViewCount from "@/components/content-views/ViewCount";
import type { NewsItem } from "@/types/news";

import { Badge, Card } from "../ui";

type NewsCardProps = {
  item: NewsItem;
  index?: number;
  compact?: boolean;
  lead?: boolean;
  horizontal?: boolean;
  catalog?: boolean;
  newsroom?: boolean;
  relatedRecommendation?: boolean;
};

type IconProps = {
  className?: string;
};

function ArrowUpRightIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        d="M7 17 17 7M8 7h9v9"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function ClockIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        cx="12"
        cy="12"
        r="8.5"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M12 7.8V12l2.8 1.8"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
    </svg>
  );
}

function CalendarCheckIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        d="M7 3.5v3m10-3v3M4.5 9.5h15M7 5h10c1.7 0 3 1.3 3 3v9c0 1.7-1.3 3-3 3H7c-1.7 0-3-1.3-3-3V8c0-1.7 1.3-3 3-3Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
      <path
        d="m8.5 14.3 2 2 4.5-4.6"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
    </svg>
  );
}

export default async function NewsCard({
  item,
  index = 0,
  compact = false,
  lead = false,
  horizontal = false,
  catalog = false,
  newsroom = false,
  relatedRecommendation = false,
}: NewsCardProps) {
  const locale = await getLocale();
  const t = await getTranslations("NewsCard");
  const newsHref = `/news/${item.slug}`;
  const titleId = `news-card-${item.id}-title`;

  return (
    <Card
      as="article"
      variant="interactive"
      padding="none"
      aria-labelledby={titleId}
      className={`group relative isolate flex overflow-hidden bg-surface animate-fade-in-up ${newsroom ? "h-full min-w-0 flex-col rounded-xl border border-slate-200 shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-[#292e36] dark:bg-[#191c21]" : horizontal ? "flex-col-reverse rounded-xl sm:flex-row-reverse" : catalog ? "flex-col rounded-xl" : `flex-col rounded-[1.5rem] ${compact ? "h-auto" : "h-full"}`}`}
      style={{ animationDelay: `${index * 70}ms` }}
    >
      {!horizontal && !catalog && <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-brand/15 via-brand/5 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100"
      />}

      {!horizontal && !catalog && <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 size-52 rounded-full border border-brand/10 transition-transform duration-700 group-hover:scale-125"
      />}

      {!horizontal && !catalog && <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-24 size-56 rounded-full bg-brand/5 blur-3xl transition-transform duration-700 group-hover:scale-125"
      />}

      {(item.imageUrl || item.slug === "vatandoshlar-de-endi-uzde") && (
        <Link href={newsHref} aria-label={item.title} className={`relative z-30 block w-full overflow-hidden ${newsroom ? "aspect-[16/9] shrink-0" : horizontal ? "aspect-[16/7] shrink-0 sm:aspect-auto sm:w-[32%]" : catalog ? (item.slug === "vatandoshlar-de-endi-uzde" ? "aspect-[16/9] shrink-0" : "aspect-[2.5/1] shrink-0") : lead ? "min-h-[220px] flex-1" : relatedRecommendation && item.slug === "vatandoshlar-de-endi-uzde" ? "aspect-[16/9] shrink-0" : "aspect-[2/1] shrink-0"}`}>
          <Image
            src={newsroom && item.slug === "germaniyada-tibbiyot-diplomlarini-tan-olish-2026" ? "/images/news/newsroom-medical-editorial.webp" : item.slug === "germaniyada-tibbiyot-diplomlarini-tan-olish-2026" ? "/images/news/medical-recognition-2026.webp" : item.slug === "vatandoshlar-de-endi-uzde" ? "/images/news/uzde-rebranding-2026.webp" : item.imageUrl!}
            alt={item.title}
            fill
            unoptimized
            sizes={horizontal ? "(max-width: 640px) 100vw, 32vw" : "(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"}
            className={
                item.slug === "vatandoshlar-de-endi-uzde"
                  ? "object-contain bg-[#f7f7f4]"
                  : newsroom
                  ? "object-cover object-center transition-transform duration-500 group-hover:scale-[1.015]"
                  : "object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              }
          />
        </Link>
      )}

      <div className={`relative z-10 flex w-full flex-col ${newsroom ? "min-w-0 flex-1 p-4 sm:p-5" : horizontal ? "min-w-0 flex-1 justify-center p-4 sm:p-5" : catalog ? "p-4" : lead ? "shrink-0 p-4 sm:p-5" : compact ? "flex-1 p-4 sm:p-5" : "flex-1 p-5 sm:p-6"}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Badge variant="primary">
            {item.category}
          </Badge>

          <div className="flex items-center gap-3 text-sm text-text-muted">
            <span className="inline-flex items-center gap-1.5">
              <ClockIcon className="size-4 shrink-0" />
              {item.readingTime}
            </span>

            <ViewCount
              count={item.viewCount}
              locale={locale}
            />
          </div>
        </div>

        <div className={newsroom ? "mt-3 flex-1" : compact || lead || horizontal || catalog ? "mt-2" : "mt-5"}>
          <p className={`text-xs font-semibold uppercase tracking-[0.16em] text-accent ${newsroom && item.category.trim().toLowerCase() === item.contentType.trim().toLowerCase() ? "max-sm:hidden" : ""}`}>
            {item.contentType}
          </p>

          <h3
            id={titleId}
            className={`mt-2 font-bold leading-snug tracking-tight text-text-primary ${newsroom ? "line-clamp-3 text-base sm:text-lg" : catalog ? "text-base sm:text-lg" : horizontal ? "text-lg sm:text-xl" : compact ? "text-lg" : "text-xl sm:text-[22px]"}`}
          >
            <Link
              href={newsHref}
              className="outline-none transition-colors duration-200 group-hover:text-brand focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4 focus-visible:ring-offset-surface"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 z-20"
              />
              {item.title}
            </Link>
          </h3>

          <p className={`mt-3 text-sm leading-6 text-text-secondary ${compact || horizontal || catalog ? "line-clamp-2" : "truncate-lines-3"}`}>
            {item.excerpt}
          </p>
        </div>

        <div className={newsroom ? "mt-auto pt-5" : compact || lead || horizontal || catalog ? "mt-3" : "mt-auto pt-5"}>
          <div className="flex items-end justify-between gap-5 border-t border-border-default pt-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-medium text-text-muted">
                <CalendarCheckIcon className="size-4 shrink-0" />
                {t("verified")}
              </div>

              <time
                className="mt-1 block text-sm font-semibold text-text-secondary"
                dateTime={item.verifiedAt}
              >
                {formatNewsDate(
                  item.verifiedAt,
                  locale,
                )}
              </time>
            </div>

            <span
              aria-hidden="true"
              className="flex shrink-0 items-center gap-2 text-sm font-semibold text-brand transition-all duration-300 group-hover:gap-3"
            >
              {t("details")}

              <ArrowUpRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}