import { marketPublicKey } from "@/lib/market/market-public-key";
import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { ArrowUpRight, Bell, Check, CheckCheck, MessageCircle, ShoppingBag } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { requirePublicUser } from "@/lib/auth/user";
import { getNotificationsForUser } from "@/lib/notifications/notification-repository";
import AccountSectionHeader from "@/components/account/AccountSectionHeader";
import styles from "@/components/account/AccountEditorial.module.css";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "./actions";

export const metadata: Metadata = {
  title: "Notifications | UzDe",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const de = locale === "de";
  const context = await requirePublicUser(locale, "/account/notifications");
  const notifications = await getNotificationsForUser(context.user.id);
  const unreadCount = notifications.filter((item) => item.readAt === null).length;
  const copy = de
    ? {
        title: "Benachrichtigungen",
        description: "Aktuelles aus Community und Market.",
        marketHidden: "Anzeige ausgeblendet", marketRemoved: "Anzeige entfernt",
        marketOpen: "Anzeige öffnen", marketMissing: "Anzeige nicht mehr verfügbar",
        empty: "Noch keine Benachrichtigungen.",
        newAnswer: "Neue Antwort", answerReply: "Neue Reaktion auf Ihre Antwort",
        open: "Diskussion öffnen", questionMissing: "Diskussion nicht mehr verfügbar",
        markRead: "Als gelesen markieren", markAll: "Alle als gelesen markieren",
        unread: "Ungelesen", read: "Gelesen", shown: "Angezeigt",
      }
    : {
        title: "Bildirişnomalar",
        description: "Community va Marketdagi yangiliklar.",
        marketHidden: "E’lon yaşirildi", marketRemoved: "E’lon olib taşlandi",
        marketOpen: "E’lonni oçiş", marketMissing: "E’lon endi mavjud emas",
        empty: "Hozirça bildirişnoma yöq.",
        newAnswer: "Yangi javob", answerReply: "Javobingizga yangi izoh",
        open: "Muhokamani oçiş", questionMissing: "Muhokama endi mavjud emas",
        markRead: "Öqilgan deb belgilaş", markAll: "Barçasini öqilgan deb belgilaş",
        unread: "Öqilmagan", read: "Öqilgan", shown: "Körsatilgan",
      };
  const dateFormat = new Intl.DateTimeFormat(de ? "de-DE" : "uz-Latn-UZ", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Berlin",
  });

  return (
    <main className={styles.page}>
      <div className={styles.frame}>
        <AccountSectionHeader
          locale={locale}
          title={copy.title}
          description={copy.description}
          action={unreadCount > 0 ? (
            <form action={markAllNotificationsReadAction}>
              <input type="hidden" name="locale" value={locale} />
              <button type="submit" className={styles.editLink}><CheckCheck size={18} aria-hidden="true" />{copy.markAll}</button>
            </form>
          ) : undefined}
        />

        <section className={styles.notificationSection} aria-label={copy.title}>
          <div className={styles.notificationSummary}>
            <span>{copy.shown}: <strong>{notifications.length}</strong></span>
            <span>{copy.unread}: <strong>{unreadCount}</strong></span>
          </div>
          {notifications.length === 0 ? (
            <div className={styles.emptyPanel}><Bell size={24} aria-hidden="true" /><p>{copy.empty}</p></div>
          ) : (
            <ul className={styles.notificationList}>
              {notifications.map((notification) => {
                const isCommunity = notification.type === "savol_new_answer" || notification.type === "savol_answer_reply";
                const isUnread = notification.readAt === null;
                const Icon = isCommunity ? MessageCircle : ShoppingBag;
                const typeLabel = notification.type === "savol_new_answer" ? copy.newAnswer
                  : notification.type === "savol_answer_reply" ? copy.answerReply
                  : notification.type === "market_listing_hidden" ? copy.marketHidden : copy.marketRemoved;
                const title = isCommunity ? notification.questionTitle ?? copy.questionMissing : notification.marketListingTitle ?? copy.marketMissing;
                const href = isCommunity && notification.questionSlug ? `/community/${notification.questionSlug}`
                  : notification.type === "market_listing_hidden" && notification.marketListingId && notification.marketListingSlug
                    ? `/market/${marketPublicKey({ id: notification.marketListingId, slug: notification.marketListingSlug })}` : null;
                const date = new Date(notification.createdAt);
                return (
                  <li key={notification.id} className={styles.notificationRow} data-unread={isUnread}>
                    <span className={styles.notificationIcon}><Icon size={21} strokeWidth={1.75} aria-hidden="true" /></span>
                    <div className={styles.notificationBody}>
                      <div className={styles.notificationMeta}>
                        <span className={styles.notificationType}>{typeLabel}</span>
                        <span className={styles.notificationStatus}>
                          {isUnread && <span className={styles.unreadDot} aria-hidden="true" />}
                          {isUnread ? copy.unread : copy.read}
                        </span>
                      </div>
                      <h2>{title}</h2>
                      <div className={styles.notificationDetails}>
                        {notification.actorDisplayName && <span>{notification.actorDisplayName}</span>}
                        {!Number.isNaN(date.getTime()) && <time dateTime={date.toISOString()}>{dateFormat.format(date)}</time>}
                      </div>
                    </div>
                    <div className={styles.notificationActions}>
                      {href && <Link href={href} className={styles.editLink}>{isCommunity ? copy.open : copy.marketOpen}<ArrowUpRight size={16} aria-hidden="true" /></Link>}
                      {isUnread && (
                        <form action={markNotificationReadAction}>
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="notificationId" value={notification.id} />
                          <button type="submit" className={styles.quietAction}><Check size={16} aria-hidden="true" />{copy.markRead}</button>
                        </form>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
