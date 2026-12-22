"use server";

import { getLocale } from "next-intl/server";
import { revalidatePath } from "next/cache";
import { redirect } from "@/i18n/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { getDb } from "@/lib/db";
import { isServiceId, readProfessionalInput } from "@/lib/services/professional-service-model";
import { createProfessionalService, updateProfessionalService } from "@/lib/services/professional-service-repository";

export async function saveProfessionalAction(id: string | null, _previous: { error: string }, form: FormData): Promise<{ error: string }> {
  const locale = await getLocale() === "de" ? "de" : "uz";
  await requireAdmin(locale);
  const t = (uz: string, de: string) => locale === "de" ? de : uz;
  const input = readProfessionalInput(form, id !== null);
  const revision = String(form.get("revision") ?? "");
  if (!input || (id !== null && (!isServiceId(id) || !/^\d{1,9}$/.test(revision) || Number(revision) < 1))) {
    return {error:t("Har ikki tildagi majburiy maydonlarni va tartib raqamini tekshiring.", "Bitte prüfen Sie die Pflichtfelder in beiden Sprachen und die Reihenfolge.")};
  }
  try {
    if (id === null) {
      await createProfessionalService(getDb(), input);
    } else if (!await updateProfessionalService(getDb(),id,Number(revision),input)) {
      return {error:t("Yozuv boshqa oynada o‘zgargan. Sahifani yangilang.", "Der Eintrag wurde zwischenzeitlich geändert. Bitte laden Sie die Seite neu.")};
    }
  } catch (error) {
    console.error("Professional service save failed", error);
    return {error:t("Xizmat saqlanmadi. Qayta urinib ko‘ring.", "Die Dienstleistung konnte nicht gespeichert werden. Bitte erneut versuchen.")};
  }
  revalidatePath("/[locale]/admin/services","page");
  revalidatePath("/[locale]/services","page");
  revalidatePath("/[locale]","page");
  return redirect({href:"/admin/services",locale});
}
