import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { ArrowUpRight, MapPin, Pencil } from "lucide-react";
import AccountSignOutButton from "@/components/account/AccountSignOutButton";
import PublicUserAvatar from "@/components/account/PublicUserAvatar";
import { getAccountNavigation } from "@/components/account/account-navigation";
import styles from "@/components/account/AccountEditorial.module.css";
import { Link } from "@/i18n/navigation";
import { requirePublicUser } from "@/lib/auth/user";
import { countUnreadMessages } from "@/lib/messaging/messaging-repository";

export const metadata: Metadata = {
  title: "UzDe ID",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const de = locale === "de";
  const context = await requirePublicUser(locale);
  const unreadCount = await countUnreadMessages(context.user.id);
  const groups = getAccountNavigation(locale);
  const name = context.profile?.displayName || context.user.email;
  const location = context.homeLocation?.cityName || context.homeLocation?.stateName;
  const { completedFields, totalFields, isComplete } = context.completion;

  return (
    <main className={styles.page}>
      <div className={styles.frame}>
        <header className={styles.heading}>
          <div>
            <p className={styles.eyebrow}>UzDe ID</p>
            <h1 className={styles.title}>{de ? "Mein Konto" : "Mening akkauntim"}</h1>
          </div>
          <Link className={styles.editLink} href="/account/profile">
            <Pencil size={16} aria-hidden="true" />
            {de ? "Profil bearbeiten" : "Profilni tahrirlaş"}
          </Link>
        </header>

        <div className={styles.overview}>
          <section aria-label={de ? "Mein Profil" : "Mening profilim"} className={styles.identity}>
            <PublicUserAvatar name={name} avatarUrl={context.profile?.avatarUrl} size="xl" />
            <div className={styles.identityText}>
              <h2>{name}</h2>
              {name !== context.user.email && <p className={styles.email}>{context.user.email}</p>}
              <Link className={styles.location} href={location ? "/my-city" : "/account/profile"}>
                <MapPin size={16} aria-hidden="true" />
                {location || (de ? "Wohnort hinzufügen" : "Yaşaş joyini qöşiş")}
              </Link>
            </div>
          </section>

          <section aria-label={de ? "Kontoübersicht" : "Akkaunt holati"} className={styles.metrics}>
            <Link href="/account/messages" className={styles.metric}>
              <span className={styles.metricLabel}>
                {de ? "Ungelesene Nachrichten" : "Öqilmagan xabarlar"}
                <ArrowUpRight size={17} aria-hidden="true" />
              </span>
              <strong className={styles.metricNumber}>{unreadCount}</strong>
              <span className={styles.metricHint}>{de ? "Zum Posteingang" : "Xabarlarga ötiş"}</span>
            </Link>
            <Link href="/account/profile" className={styles.metric}>
              <span className={styles.metricLabel}>
                {de ? "Profilstatus" : "Profil holati"}
                <ArrowUpRight size={17} aria-hidden="true" />
              </span>
              <strong className={styles.metricNumber}>{completedFields}<span> / {totalFields}</span></strong>
              <span className={styles.metricHint}>
                {isComplete ? (de ? "Profil vollständig" : "Profil töliq") : (de ? "Profil ergänzen" : "Profilni töldiriş")}
              </span>
            </Link>
          </section>
        </div>

        <div className={styles.sections}>
          {groups.map((group) => (
            <section key={group.label}>
              <h2 className={styles.sectionTitle}>{group.label}</h2>
              <nav className={styles.sectionNav} aria-label={group.label}>
                {group.items.map(({ key, href, icon: Icon, label, description }) => (
                  <Link key={key} href={key === "city" && !location ? "/account/profile" : href} className={styles.destination}>
                    <span className={styles.destinationIcon}><Icon size={20} strokeWidth={1.75} aria-hidden="true" /></span>
                    <span className={styles.destinationText}>
                      <strong>{label}</strong>
                      <span>{key === "city" && !location
                        ? (de ? "Wählen Sie Ihren Wohnort im Profil." : "Profilingizda yaşaş joyingizni tanlang.")
                        : description}</span>
                    </span>
                    {key === "messages" && unreadCount > 0 && (
                      <span className={styles.badge} aria-label={de ? `${unreadCount} ungelesene Nachrichten` : `${unreadCount} ta öqilmagan xabar`}>
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                    <ArrowUpRight size={18} aria-hidden="true" className={styles.destinationArrow} />
                  </Link>
                ))}
              </nav>
            </section>
          ))}
        </div>

        <div className={styles.accountFooter}>
          <Link href="/" className={styles.backLink}>{de ? "Zur Startseite" : "Boş sahifaga qaytiş"} <ArrowUpRight size={16} aria-hidden="true" /></Link>
          <AccountSignOutButton locale={locale} />
        </div>
      </div>
    </main>
  );
}
