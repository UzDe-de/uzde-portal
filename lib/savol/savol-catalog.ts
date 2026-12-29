import type { QuestionCategory } from "@/types/savol";

export type SavolCatalogCategory = Readonly<{
  id: string;
  key: string;
  label: string;
  count: number;
}>;

export type SavolAnswerFilter = "all" | "unanswered" | "answered";

export type SavolCatalogQuestion = Readonly<{
  id: string;
  slug: string;
  categoryId: string;
  categoryLabel: string;
  title: string;
  excerpt: string;
  searchText: string;
  authorName: string;
  authorAvatarUrl: string | null;
  createdAt: string;
  dateLabel: string;
  dayKey: string;
  dayLabel: string;
  timeLabel: string;
  answerCount: number;
}>;

// Match both established Uzbek Latin spellings and the legacy alternate spellings.
// User-generated titles and descriptions themselves stay unchanged.
export function normalizeSavolSearch(value: string): string {
  return value.normalize("NFC").toLowerCase()
    .replace(/[‘’ʻʼ`´]/g, "'")
    .replace(/ş/g, "sh")
    .replace(/ç/g, "ch")
    .replace(/ö/g, "o'")
    .replace(/ǵ/g, "g'")
    .replace(/\s+/gu, " ")
    .trim();
}

export function savolCategoryLabel(category: QuestionCategory, de: boolean): string {
  if (de) return category.labelDe;
  // Only adapt the standard UI labels; preserve any custom database labels.
  if (category.key === "work") return "Ish";
  if (category.key === "other") return "Boshqa";
  return category.labelUz;
}

export function savolExcerpt(body: string): string {
  const compact = body.trim().replace(/\s+/gu, " ");
  const characters = Array.from(compact);
  return characters.length > 360 ? `${characters.slice(0, 360).join("").trimEnd()}…` : compact;
}

export function filterSavolQuestions(
  questions: readonly SavolCatalogQuestion[],
  categoryId: string | null,
  query: string,
  answerFilter: SavolAnswerFilter = "all",
): readonly SavolCatalogQuestion[] {
  const match = normalizeSavolSearch(query);
  return questions.filter(question =>
    (categoryId === null || question.categoryId === categoryId)
    && (!match || question.searchText.includes(match))
    && (answerFilter === "all" || (answerFilter === "answered" ? question.answerCount > 0 : question.answerCount === 0)),
  );
}
