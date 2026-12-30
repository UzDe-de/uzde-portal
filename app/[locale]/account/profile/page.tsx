import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import ProfileSetupForm from "@/components/account/ProfileSetupForm";
import GoogleAccountLink from "@/components/account/GoogleAccountLink";
import AccountSectionHeader from "@/components/account/AccountSectionHeader";
import styles from "@/components/account/AccountEditorial.module.css";
import { googleLinkStatus } from "@/lib/auth/google-account-link";
import { requirePublicUser } from "@/lib/auth/user";
import { getActiveProfileLocations } from "@/lib/locations/location-repository";
import { interestOptions, residencyStageOptions } from "@/lib/users/profile-options";

export const metadata: Metadata = {
  title: "UzDe ID profil",
  robots: { index: false, follow: false },
};

export default async function AccountProfilePage() {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const de = locale === "de";

  const [context, locations] = await Promise.all([
    requirePublicUser(locale),
    getActiveProfileLocations(),
  ]);

  const googleStatus = await googleLinkStatus(context.user.id);
  const { completedFields, totalFields, isComplete } = context.completion;

  return (
    <main className={styles.page}>
      <div className={styles.frame}>
        <AccountSectionHeader
          locale={locale}
          title={de ? "Profil & Einstellungen" : "Profil va sozlamalar"}
          description={de ? "Persönliche Daten, Wohnort und Interessen verwalten." : "Şaxsiy ma’lumotlar, yaşaş joyi va qiziqişlaringizni boşqaring."}
        />
        <div className={styles.profileLayout}>
          <ProfileSetupForm
            locale={locale}
            context={context}
            locations={locations}
            residencyOptions={residencyStageOptions.map((option) => ({
              value: option.value,
              label: de ? option.de : option.uz,
            }))}
            interestOptions={interestOptions.map((option) => ({
              value: option.value,
              label: de ? option.de : option.uz,
            }))}
          />
          <aside className={styles.profileAside} aria-label={de ? "Kontoinformationen" : "Akkaunt ma’lumotlari"}>
            <section className={styles.profilePanel}>
              <h2 className={styles.sectionTitle}>UzDe ID</h2>
              <dl className={styles.accountFacts}>
                <div>
                  <dt>E-Mail</dt>
                  <dd>{context.user.email}</dd>
                </div>
                <div>
                  <dt>{de ? "Profilstatus" : "Profil holati"}</dt>
                  <dd>{completedFields} / {totalFields} · {isComplete ? (de ? "Vollständig" : "Töliq") : (de ? "Noch unvollständig" : "Hali töliq emas")}</dd>
                </div>
              </dl>
            </section>
            {googleStatus && <GoogleAccountLink locale={locale} linked={googleStatus.linked} hasPassword={googleStatus.has_password} />}
          </aside>
        </div>
      </div>
    </main>
  );
}
