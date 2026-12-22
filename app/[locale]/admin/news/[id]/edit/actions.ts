"use server";

import { isNewsContentType } from "@/lib/news/content-types";
import { parseNewsContent } from "@/lib/news/sanitize-rich-text";

import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import {
  updateAdminNewsArticle,
} from "@/lib/news/admin-news-repository";

type NewsEditActionState = {
  error: string | null;
};


function getString(
  formData: FormData,
  key: string,
): string {
  const value = formData.get(key);

  return typeof value === "string"
    ? value.trim()
    : "";
}



function normalizeSlug(
  value: string,
): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-|-$/g, "");
}

function isValidDate(
  value: string,
): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function isValidUrl(
  value: string,
): boolean {
  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" ||
      url.protocol === "http:"
    );
  } catch {
    return false;
  }
}


function isUniqueViolation(
  error: unknown,
): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  );
}

export async function updateNewsAction(
  articleId: string,
  expectedUpdatedAt: string,
  _previousState: NewsEditActionState,
  formData: FormData,
): Promise<NewsEditActionState> {
  const locale = await getLocale();

  const appLocale =
    locale === "de"
      ? "de"
      : "uz";

  await requireAdmin(appLocale);

  if (getString(formData, "editingArticleId") !== articleId) {
    return { error: appLocale === "de" ? "Der Beitrag hat sich geändert. Bitte öffnen Sie ihn erneut." : "Maqola mos kelmadi. Uni qayta oching." };
  }

  const slug = normalizeSlug(
    getString(formData, "slug"),
  );

  const titleUz =
    getString(formData, "titleUz");

  const titleDe =
    getString(formData, "titleDe");

  const excerptUz =
    getString(formData, "excerptUz");

  const excerptDe =
    getString(formData, "excerptDe");

  const contentUz =
    parseNewsContent(
      getString(formData, "contentUz"),
    );

  const contentDe =
    parseNewsContent(
      getString(formData, "contentDe"),
    );

  const categoryUz =
    getString(formData, "categoryUz");

  const categoryDe =
    getString(formData, "categoryDe");

  const contentTypeValue =
    getString(formData, "contentType");

  const readingTimeUz =
    getString(formData, "readingTimeUz");

  const readingTimeDe =
    getString(formData, "readingTimeDe");

  const sourceNameUz =
    getString(formData, "sourceNameUz");

  const sourceNameDe =
    getString(formData, "sourceNameDe");

  const sourceUrl =
    getString(formData, "sourceUrl");

  const imageUrl = getString(formData, "imageUrl");

  const sourceLanguageUz =
    getString(
      formData,
      "sourceLanguageUz",
    );

  const sourceLanguageDe =
    getString(
      formData,
      "sourceLanguageDe",
    );

  const locationUz =
    getString(formData, "locationUz");

  const locationDe =
    getString(formData, "locationDe");

  const verifiedAt =
    getString(formData, "verifiedAt");

  const authorName = getString(formData, "authorName").trim();
  if (authorName.length > 120 || /[\u0000-\u001f\u007f]/.test(authorName)) {
    return { error: appLocale === "de" ? "Ungültiger Autorenname (max. 120 Zeichen)." : "Muallif ismi noto‘g‘ri (maks. 120 belgi)." };
  }

  const requiredValues = [
    slug,
    titleUz,
    titleDe,
    excerptUz,
    excerptDe,
    categoryUz,
    categoryDe,
    readingTimeUz,
    readingTimeDe,
    sourceNameUz,
    sourceNameDe,
    sourceUrl,
    sourceLanguageUz,
    sourceLanguageDe,
    verifiedAt,
  ];

  if (
    requiredValues.some(
      (value) => !value,
    ) ||
    contentUz.length === 0 ||
    contentDe.length === 0
  ) {
    return {
      error:
        appLocale === "de"
          ? "Bitte füllen Sie alle Pflichtfelder in beiden Sprachen aus."
          : "Ikkala tildagi barcha majburiy maydonlarni to‘ldiring.",
    };
  }

  if (!isNewsContentType(contentTypeValue)) {
    return {
      error:
        appLocale === "de"
          ? "Der ausgewählte Inhaltstyp ist ungültig."
          : "Tanlangan kontent turi noto‘g‘ri.",
    };
  }

  if (!isValidUrl(sourceUrl)) {
    return {
      error:
        appLocale === "de"
          ? "Bitte geben Sie eine gültige Quellen-URL ein."
          : "To‘g‘ri manba URL manzilini kiriting.",
    };
  }

  if (imageUrl && !(
    /^\/api\/news\/images\/[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.webp$/.test(imageUrl) ||
    /^\/images\/news\/[a-zA-Z0-9/_-]+\.(?:webp|png|jpe?g|avif)$/.test(imageUrl) ||
    (() => {
      try {
        const url = new URL(imageUrl);
        return url.protocol === "https:" && !url.username && !url.password;
      } catch {
        return false;
      }
    })()
  )) {
    return {
      error: appLocale === "de"
        ? "Bitte geben Sie eine gültige Bild-URL ein."
        : "To‘g‘ri rasm URL manzilini kiriting.",
    };
  }

  if (!isValidDate(verifiedAt)) {
    return {
      error:
        appLocale === "de"
          ? "Bitte geben Sie ein gültiges Prüfdatum ein."
          : "To‘g‘ri tekshiruv sanasini kiriting.",
    };
  }

  try {
    const updated =
      await updateAdminNewsArticle(
        articleId,
        {
          slug,
          titleUz,
          titleDe,
          excerptUz,
          excerptDe,
          contentUz,
          contentDe,
          categoryUz,
          categoryDe,
          contentType:
            contentTypeValue,
          readingTimeUz,
          readingTimeDe,
          sourceNameUz,
          sourceNameDe,
          sourceUrl,
          imageUrl: imageUrl || null,
          authorName: authorName || null,
          sourceLanguageUz,
          sourceLanguageDe,
          locationUz:
            locationUz || undefined,
          locationDe:
            locationDe || undefined,
          verifiedAt,
        },
        expectedUpdatedAt,
      );

    if (!updated) {
      return {
        error:
          appLocale === "de"
            ? "Der Beitrag wurde zwischenzeitlich geändert oder entfernt. Bitte öffnen Sie ihn erneut."
            : "Maqola boshqa oynada yangilangan yoki o‘chirilgan. Qayta oching.",
      };
    }
  } catch (error) {
    if (isUniqueViolation(error)) {
      return {
        error:
          appLocale === "de"
            ? "Dieser Slug wird bereits verwendet. Bitte wählen Sie einen anderen."
            : "Bu slug allaqachon ishlatilgan. Boshqa slug tanlang.",
      };
    }

    console.error(
      "Failed to update admin news article:",
      error,
    );

    return {
      error:
        appLocale === "de"
          ? "Die Änderungen konnten nicht gespeichert werden. Bitte versuchen Sie es erneut."
          : "O‘zgarishlarni saqlab bo‘lmadi. Qayta urinib ko‘ring.",
    };
  }

  return redirect({
    href: "/admin/news",
    locale: appLocale,
  });
}
