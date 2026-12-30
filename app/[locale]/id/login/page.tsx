import type { Metadata } from "next";
import AuthShell from "@/components/auth/AuthShell";
import { getLocale } from "next-intl/server";

import PublicLoginForm from "@/components/auth/PublicLoginForm";
import { redirect } from "@/i18n/navigation";
import { getCurrentPublicUser } from "@/lib/auth/user";

export const metadata: Metadata = {
  title: "UzDe ID",
  robots: {
    index: false,
    follow: false,
  },
};

type LoginSearchParams = Readonly<{
  oauthError?: string;
  returnTo?: string;
}>;

function getSafeReturnTo(
  value: string | undefined,
): string {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\")
  ) {
    return "/account";
  }

  return value;
}

export default async function VatandoshlarIdLoginPage({
  searchParams,
}: Readonly<{
  searchParams: Promise<LoginSearchParams>;
}>) {
  const locale =
    (await getLocale()) === "de"
      ? "de"
      : "uz";

  const {
    oauthError,
    returnTo: rawReturnTo,
  } = await searchParams;

  const returnTo =
    getSafeReturnTo(rawReturnTo);

  const currentUser =
    await getCurrentPublicUser();

  if (currentUser) {
    return redirect({
      href: returnTo,
      locale,
    });
  }

  const copy =
    locale === "de"
      ? {
          eyebrow: "UZDE ID",
          description:
            "Bleiben Sie im Portal und melden Sie sich mit Ihrer UzDe ID oder einem Google-Konto an.",
          newUser:
            "Noch kein Konto?",
          register:
            "Konto erstellen",
          back:
            "Zur Startseite",
          notLinked:
            "Dieses Google-Konto kann derzeit nicht zur Anmeldung verwendet werden.",
          googleUnverified:
            "Google konnte keine bestätigte E-Mail-Adresse bereitstellen.",
          emailConflict: "Für diese E-Mail-Adresse besteht bereits ein Konto. Melden Sie sich mit Ihrer bisherigen Methode an und verknüpfen Sie Google in Ihrem Profil.",
          registrationExpired: "Die Google-Bestätigung ist abgelaufen. Bitte fahren Sie erneut mit Google fort.",
          registrationFailed: "Das Konto konnte nicht erstellt werden. Bitte fahren Sie erneut mit Google fort.",
        }
      : {
          eyebrow: "UZDE ID",
          description:
            "Portaldan uzilmasdan UzDe ID yoki Google hisobingiz orqali davom eting.",
          newUser:
            "Hali hisobingiz yo‘qmi?",
          register:
            "Hisob yaratish",
          back:
            "Bosh sahifaga qaytish",
          notLinked:
            "Bu Google hisobi orqali hozir kirib bölmaydi.",
          googleUnverified:
            "Google tasdiqlangan e-mail manzilini taqdim etmadi.",
          emailConflict: "Bu e-mail bilan hisob mavjud. Avvalgi usulingiz bilan kiring va Google hisobini profilingizda boğlang.",
          registrationExpired: "Google tasdiqlaş muddati tugadi. Google orqali qayta davom eting.",
          registrationFailed: "Hisob yaratib bölmadi. Google orqali qayta davom eting.",
        };

  const oauthMessage =
    oauthError === "not_linked" ? copy.notLinked
    : oauthError === "google_unverified" ? copy.googleUnverified
    : oauthError === "email_conflict" || oauthError === "admin_email_conflict" ? copy.emailConflict
    : oauthError === "registration_expired" ? copy.registrationExpired
    : oauthError === "registration_failed" || oauthError === "registration_required" ? copy.registrationFailed
    : null;

  return (
    <AuthShell locale={locale} mode="login" title={locale === "de" ? "Anmelden" : "Kiriş"}>
      {oauthMessage && (
        <p role="alert" className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">{oauthMessage}</p>
      )}
      <PublicLoginForm locale={locale} returnTo={returnTo} />
    </AuthShell>
  );
}
