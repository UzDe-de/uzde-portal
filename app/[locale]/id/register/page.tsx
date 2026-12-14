import type { Metadata } from "next";
import AuthShell from "@/components/auth/AuthShell";
import { getLocale } from "next-intl/server";

import PublicRegisterForm from "@/components/auth/PublicRegisterForm";
import { redirect } from "@/i18n/navigation";
import { getCurrentPublicUser } from "@/lib/auth/user";

export const metadata: Metadata = { title: "UzDe hisobini yaratish", robots: { index: false, follow: false } };

export default async function VatandoshlarIdRegisterPage({ searchParams }: Readonly<{ searchParams: Promise<{ oauthError?: string; privacyError?: string }> }>) {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const currentUser = await getCurrentPublicUser();
  if (currentUser) return redirect({ href: "/account", locale });
  const query = await searchParams;

  const copy = locale === "de"
    ? {
        eyebrow: "UZDE ID",
        description: "Erstellen Sie ein Konto mit E-Mail und Passwort oder mit Google. Danach können Sie Ihr Profil personalisieren.",
        login: "Sie haben bereits ein Konto? Anmelden",
        privacyError: "Bitte bestätigen Sie die Datenschutzerklärung, bevor Sie fortfahren.",
        emailConflict: "Für diese E-Mail-Adresse besteht bereits eine UzDe ID. Aus Sicherheitsgründen wird sie nicht automatisch mit Google verknüpft.",
        googleUnverified: "Google konnte keine bestätigte E-Mail-Adresse bereitstellen.",
        googleNotLinked: "Dieses Google-Konto ist noch nicht bei UzDe registriert. Bestätigen Sie die Datenschutzerklärung und wählen Sie anschließend „Mit Google registrieren“. Sie müssen die E-Mail- und Passwortfelder nicht ausfüllen.",
      }
    : {
        eyebrow: "UZDE ID",
        description: "E-mail va parol yoki Google orqali hisob yarating. Keyingi bosqichda profilingizni moslashtirishingiz mumkin.",
        login: "Hisobingiz bormi? Kirish",
        privacyError: "Davom etishdan oldin Maxfiylik siyosati bilan tanishganingizni tasdiqlang.",
        emailConflict: "Bu e-mail bilan UzDe ID mavjud. Xavfsizlik uchun u Google hisobiga avtomatik bog‘lanmaydi.",
        googleUnverified: "Google tasdiqlangan e-mail manzilini taqdim etmadi.",
        googleNotLinked: "Bu Google hisobi hali UzDe’da ro‘yxatdan o‘tmagan. Maxfiylik siyosatiga rozilik bildiring va «Google orqali ro‘yxatdan o‘tish» tugmasini bosing. E-mail va parol maydonlarini to‘ldirish shart emas.",
      };

  const oauthMessage = query.privacyError === "1"
    ? copy.privacyError
    : query.oauthError === "email_conflict" || query.oauthError === "admin_email_conflict"
      ? copy.emailConflict
      : query.oauthError === "google_unverified"
        ? copy.googleUnverified
        : query.oauthError === "not_linked"
          ? copy.googleNotLinked
          : null;

  return (
    <AuthShell locale={locale} mode="register" title={locale === "de" ? "Konto erstellen" : "Röyxatdan ötiş"}>
      {oauthMessage && (
        <p role="alert" className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">{oauthMessage}</p>
      )}
      <PublicRegisterForm locale={locale} />
    </AuthShell>
  );
}
