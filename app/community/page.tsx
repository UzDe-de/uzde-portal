import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { getActiveQuestionCategories, getPublishedQuestions, getPublishedAnswerCountsForQuestions, getPublishedCommunityStats } from "@/lib/savol/savol-repository";
import { getSavolAuthorProfiles } from "@/lib/savol/savol-author-names";
import { normalizeSavolSearch, savolCategoryLabel, savolExcerpt, type SavolCatalogQuestion } from "@/lib/savol/savol-catalog";
import SavolCategoryFilter from "@/components/savol/SavolCategoryFilter";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const de = (await getLocale()) === "de";
  const description = de
    ? "Fragen zum Leben in Deutschland stellen, Erfahrungen teilen und sich in der UzDe. Community austauschen."
    : "Germaniyadagi hayot haqida savollar, fikrlar va tajribalar — UzDe. Community.";
  const canonical = de ? "/de/community" : "/uz/community";
  const previewImage = "/api/social-preview?v=uzde-m19-4";
  return {
    title: { absolute: "UzDe. Community" },
    description,
    alternates: { canonical, languages: { uz: "/uz/community", de: "/de/community" } },
    openGraph: {
      type: "website",
      siteName: "UzDe",
      title: "UzDe. Community",
      description,
      url: canonical,
      locale: de ? "de_DE" : "uz_UZ",
      images: [{ url: previewImage, width: 1200, height: 630, alt: "UzDe. Community", type: "image/png" }],
    },
    twitter: { card: "summary_large_image", title: "UzDe. Community", description, images: [previewImage] },
  };
}

const QUESTION_LIMIT = 30;

export default async function SavolPage() {
  const de = (await getLocale()) === "de";
  const [questions, categories, stats] = await Promise.all([
    getPublishedQuestions(QUESTION_LIMIT),
    getActiveQuestionCategories(),
    getPublishedCommunityStats(),
  ]);
  const [authors, answerCounts] = await Promise.all([
    getSavolAuthorProfiles(questions.map(question => question.authorUserId)),
    getPublishedAnswerCountsForQuestions(questions.map(question => question.id)),
  ]);

  const filterCategories = categories.map(category => ({
    id: category.id,
    key: category.key,
    label: savolCategoryLabel(category, de),
    count: stats.categoryCounts.get(category.id) ?? 0,
  }));
  const labels = new Map(filterCategories.map(category => [category.id, category.label]));
  const formatter = new Intl.DateTimeFormat(de ? "de-DE" : "uz-UZ", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Berlin",
  });

  const dayFormatter = new Intl.DateTimeFormat(de ? "de-DE" : "uz-UZ", {
    day: "numeric", month: "short", timeZone: "Europe/Berlin",
  });
  const dayKeyFormatter = new Intl.DateTimeFormat("en-CA", {
    year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Europe/Berlin",
  });
  const timeFormatter = new Intl.DateTimeFormat(de ? "de-DE" : "uz-UZ", {
    hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Europe/Berlin",
  });

  const cards: SavolCatalogQuestion[] = questions.map(question => {
    const author = authors.get(question.authorUserId);
    const categoryLabel = labels.get(question.categoryId) ?? (de ? "Sonstiges" : "Boshqa");
    return {
      id: question.id,
      slug: question.slug,
      categoryId: question.categoryId,
      categoryLabel,
      title: question.title,
      excerpt: savolExcerpt(question.body),
      searchText: normalizeSavolSearch(`${question.title} ${question.body}`),
      authorName: author?.displayName ?? (de ? "Mitglied" : "Foydalanuvchi"),
      authorAvatarUrl: author?.avatarUrl ?? null,
      createdAt: question.createdAt,
      dateLabel: formatter.format(new Date(question.createdAt)),
      dayKey: dayKeyFormatter.format(new Date(question.createdAt)),
      dayLabel: dayFormatter.format(new Date(question.createdAt)),
      timeLabel: timeFormatter.format(new Date(question.createdAt)),
      answerCount: answerCounts.get(question.id) ?? 0,
    };
  });

  return <SavolCategoryFilter de={de} categories={filterCategories} questions={cards} limit={QUESTION_LIMIT} stats={{ questionCount: stats.questionCount, answerCount: stats.answerCount, unansweredCount: stats.unansweredCount }} />;
}
