import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

import { auth } from "@/auth";
import AuthShell from "@/components/auth/AuthShell";
import { getPendingGoogleRegistration } from "@/lib/auth/google-registration";
import { confirmGoogleRegistrationAction, cancelGoogleRegistrationAction } from "./actions";

export const metadata: Metadata = {
  title: "UzDe ID",
  robots: { index: false, follow: false },
};

export default async function GoogleRegistrationConfirmPage({
  searchParams,
}: Readonly<{ searchParams: Promise<{ privacyError?: string }> }>) {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const session = await auth();
  if (session?.user) {
    redirect(`/${locale}/${session.user.role === "admin" ? "admin" : "account"}`);
  }
  const pending = await getPendingGoogleRegistration();
  if (!pending) redirect(`/${locale}/id/login?oauthError=registration_expired`);
  if (pending.locale !== locale) redirect(`/${pending.locale}/id/google/confirm`);
  const { privacyError } = await searchParams;

  const de = locale === "de";
  const copy = de ? {
    title: "UzDe ID erstellen",
    verified: "Google-Konto bestätigt",
    intro: "Bestätigen Sie die Datenschutzerklärung, um Ihr UzDe-Konto zu erstellen. Ein Passwort ist nicht erforderlich.",
    privacyBefore: "Ich habe die ",
    privacy: "Datenschutzerklärung",
    privacyAfter: " gelesen und stimme ihr zu.",
    error: "Bitte bestätigen Sie die Datenschutzerklärung.",
    submit: "Konto erstellen",
    cancel: "Abbrechen",
  } : {
    title: "UzDe ID yaratiş",
    verified: "Google hisobi tasdiqlandi",
    intro: "UzDe hisobingizni yaratiş uçun maxfiylik siyosatini tasdiqlang. Parol yaratiş şart emas.",
    privacyBefore: "",
    privacy: "Maxfiylik siyosati",
    privacyAfter: " bilan tanişdim va roziman.",
    error: "Iltimos, maxfiylik siyosatini tasdiqlang.",
    submit: "Hisob yaratiş",
    cancel: "Bekor qiliş",
  };

  return (
    <AuthShell locale={locale} mode="register" title={copy.title}>
      <section className="mb-6 flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
        <CheckCircle2 size={21} className="mt-0.5 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
        <div className="min-w-0">
          <p className="font-semibold text-slate-900 dark:text-white">{copy.verified}</p>
          <p className="mt-1 break-all text-sm text-slate-600 dark:text-slate-300">{pending.email}</p>
        </div>
      </section>
      <p className="mb-5 text-sm leading-6 text-slate-700 dark:text-slate-300">{copy.intro}</p>
      <form action={confirmGoogleRegistrationAction} className="space-y-4">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="registrationId" value={pending.registrationId} />
        <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-4 text-sm leading-6 text-slate-700 dark:border-slate-700 dark:text-slate-200">
          <input type="checkbox" name="privacyAccepted" required className="mt-1 size-4 shrink-0 accent-emerald-600" />
          <span>
            {copy.privacyBefore}
            <a href={`/${locale}/privacy`} target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-700 underline dark:text-emerald-400">{copy.privacy}</a>
            {copy.privacyAfter}
          </span>
        </label>
        {privacyError === "1" && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{copy.error}</p>}
        <button type="submit" className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-neutral-900 px-4 font-semibold text-white hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200">{copy.submit}</button>
        <button type="submit" formAction={cancelGoogleRegistrationAction} formNoValidate className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">{copy.cancel}</button>
      </form>
    </AuthShell>
  );
}
