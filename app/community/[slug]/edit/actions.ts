"use server";

import { revalidatePath } from "next/cache";
import { getCurrentPublicUser, requirePublicUser } from "@/lib/auth/user";
import { getActiveQuestionCategories, getPublishedQuestionBySlug, updateOwnPublishedQuestion } from "@/lib/savol/savol-repository";
import { redirect } from "@/i18n/navigation";

export type EditQuestionState = { error: string | null; };
async function persistQuestionEdit(
  slug: string, locale: "uz" | "de", userId: string, formData: FormData,
): Promise<EditQuestionState> {
  const question = await getPublishedQuestionBySlug(slug);
  if (!question || question.authorUserId !== userId) {
    return { error: locale === "de" ? "Keine Berechtigung." : "Tahrirlash huquqi yo‘q." };
  }
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "");
  const categories = await getActiveQuestionCategories();
  if (!categories.some((c) => c.id === categoryId) || title.length < 10 || title.length > 180 || body.length < 20 || body.length > 10000) {
    return { error: locale === "de" ? "Bitte prüfen Sie Kategorie, Titel (10–180) und Text (20–10000 Zeichen)." : "Kategoriya, sarlavha (10–180) va matnni (20–10000 belgi) tekshiring." };
  }
  const ok = await updateOwnPublishedQuestion({ questionId: question.id, authorUserId: userId, categoryId, title, body });
  if (!ok) return { error: locale === "de" ? "Änderung fehlgeschlagen." : "O‘zgartirish saqlanmadi." };
  revalidatePath(`/${locale}/community/${slug}`);
  revalidatePath(`/${locale}/community`);
  return { error: null };
}

export async function editQuestionAction(
  slug: string, locale: "uz" | "de", _state: EditQuestionState, formData: FormData,
): Promise<EditQuestionState> {
  const user = await requirePublicUser(locale, `/community/${slug}/edit`);
  const result = await persistQuestionEdit(slug, locale, user.user.id, formData);
  if (result.error) return result;
  return redirect({ href: `/community/${slug}`, locale });
}

// Inline editor: same authorization and validation, without navigation.
export async function editQuestionInlineAction(
  slug: string, locale: "uz" | "de", formData: FormData,
): Promise<EditQuestionState> {
  const user = await getCurrentPublicUser();
  if (!user) return { error: locale === "de" ? "Bitte melden Sie sich erneut an." : "Iltimos, qayta tizimga kiring." };
  return persistQuestionEdit(slug, locale, user.user.id, formData);
}
