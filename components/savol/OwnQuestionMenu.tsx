"use client";

import OwnerActionDropdown from "@/components/savol/OwnerActionDropdown";
import { useRouter } from "@/i18n/navigation";
import { removeOwnQuestionAction } from "@/app/community/[slug]/actions";

type Props = { locale: "uz" | "de"; slug: string; onEdit: () => void };

export default function OwnQuestionMenu({ locale, slug, onEdit }: Props) {
  const de = locale === "de";
  const router = useRouter();

  async function remove() {
    const result = await removeOwnQuestionAction({ locale, slug });
    if (!result.error) {
      router.replace("/community");
      router.refresh();
    }
    return result;
  }

  return (
    <OwnerActionDropdown locale={locale} label={de ? "Frage verwalten" : "Savolni boşqariş"}
      onEdit={onEdit} onRemove={remove}
      removeTitle={de ? "Frage löschen?" : "Savolni öçirasizmi?"}
      removeDescription={de
        ? "Auch alle Antworten und Kommentare werden entfernt. Diese Aktion kann nicht rückgängig gemacht werden."
        : "Savol bilan birga barça javob va izohlar ham öçiriladi. Bu amalni ortga qaytarib bölmaydi."} />
  );
}
