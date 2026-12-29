"use client";

import { useActionState } from "react";
import { Ellipsis, Eye, Pencil, Send, Trash2, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { changeTravelStatusAction, removeTravelListingAction, type TravelMutationState } from "@/app/travel/mine/actions";
import ShareButton from "@/components/shared/ShareButton";
import type { TravelListingStatus } from "@/types/travel";
import styles from "./TravelMine.module.css";

const initial: TravelMutationState = { error: null, success: false };

type Props = {
  id: string;
  slug: string;
  status: TravelListingStatus;
  locale: "uz" | "de";
  canPublish: boolean;
  shared?: { title: string; text: string; url: string };
};

export default function TravelListingActions({ id, slug, status, locale, canPublish, shared }: Props) {
  const de = locale === "de";
  const [change, changeAction, changing] = useActionState(changeTravelStatusAction, initial);
  const [remove, removeAction, removing] = useActionState(removeTravelListingAction, initial);
  const waiting = de ? "Bitte warten" : "Kuting";
  const moreLabel = de ? "Weitere Aktionen" : "Boşqa amallar";

  return (
    <div className={styles.cardActions}>
      <div className={styles.actionRow}>
        <div className={styles.mainActions}>
          {status === "draft" && canPublish && (
            <form action={changeAction}>
              <input type="hidden" name="listingId" value={id} />
              <input type="hidden" name="operation" value="publish" />
              <button type="submit" disabled={changing || removing} className={styles.publishAction}>
                <Send size={16} aria-hidden="true" />{changing ? waiting : (de ? "Veröffentlichen" : "Joylaş")}
              </button>
            </form>
          )}
          {status === "published" && (
            <Link href={`/safar/${slug}`} className={styles.smallAction}><Eye size={16} aria-hidden="true" />{de ? "Ansehen" : "Köriş"}</Link>
          )}
          {(status === "draft" || status === "published") && (
            <Link href={`/safar/mine/${id}/edit`} className={styles.smallAction}><Pencil size={16} aria-hidden="true" />{de ? "Bearbeiten" : "Tahrirlaş"}</Link>
          )}
        </div>
        <div className={styles.secondaryActions}>
          {shared && (
            <div className={styles.shareSlot}>
              <ShareButton title={shared.title} shareText={shared.text} shareUrl={shared.url} locale={locale} iconOnly ariaLabel={de ? "Anzeige teilen" : "E’lonni ulaşiş"} />
            </div>
          )}
          <details className={styles.more}>
            <summary className={styles.iconAction} aria-label={moreLabel} title={moreLabel}><Ellipsis size={22} aria-hidden="true" /></summary>
            <div className={styles.menu}>
              {status === "published" && (
                <form action={changeAction}>
                  <input type="hidden" name="listingId" value={id} />
                  <input type="hidden" name="operation" value="close" />
                  <button type="submit" className={styles.menuAction} disabled={changing || removing}><X size={17} aria-hidden="true" />{changing ? waiting : (de ? "Anzeige schließen" : "E’lonni yopiş")}</button>
                </form>
              )}
              <details className={styles.confirm}>
                <summary className={styles.dangerAction}><Trash2 size={17} aria-hidden="true" />{de ? "Löschen" : "Öçiriş"}</summary>
                <form action={removeAction}>
                  <p>{de ? "Anzeige wirklich löschen?" : "E’lonni rostdan öçirasizmi?"}</p>
                  <input type="hidden" name="listingId" value={id} />
                  <button type="submit" className={styles.deleteAction} disabled={removing || changing}>{removing ? waiting : (de ? "Ja, löschen" : "Ha, öçiriş")}</button>
                  {remove.error && <p role="alert" className={styles.error}>{remove.error}</p>}
                </form>
              </details>
            </div>
          </details>
        </div>
      </div>
      {status === "draft" && !canPublish && <p className={styles.hint}>{de ? "Bitte Abfahrtsdatum aktualisieren." : "Jönaş sanasini yangilang."}</p>}
      {change.error && <p role="alert" className={styles.error}>{change.error}</p>}
    </div>
  );
}
