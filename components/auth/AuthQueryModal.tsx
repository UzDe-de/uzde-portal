"use client";

import { useSearchParams, usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import AuthModal from "./AuthModal";
import AuthShell from "./AuthShell";
import AuthEmailRequestForm from "./AuthEmailRequestForm";
import PublicLoginForm from "./PublicLoginForm";
import GoogleOneTap from "./GoogleOneTap";
import PublicRegisterForm from "./PublicRegisterForm";

export default function AuthQueryModal() {
  const params = useSearchParams();
  const pathname = usePathname();
  const locale = useLocale() === "de" ? "de" : "uz";
  const mode = params.get("auth");
  if ((mode !== "login" && mode !== "register" && mode !== "forgot") || /^\/(uz|de)\/(id(?:\/|$)|login(?:\/|$)|admin(?:\/|$))/.test(pathname)) return null;
  const update = (next: "login" | "register" | "forgot" | null) => {
    const url = new URL(window.location.href);
    if (next) url.searchParams.set("auth", next);
    else url.searchParams.delete("auth");
    window.history.replaceState(null, "", url);
  };
  const login = mode === "login";
  const forgot = mode === "forgot";
  return (
    <AuthModal onDismiss={() => update(null)}>
      <AuthShell locale={locale} mode={mode} title={forgot ? (locale === "de" ? "Passwort vergessen?" : "Parolingizni unutdingizmi?") : login ? (locale === "de" ? "Anmelden" : "Kiriş") : (locale === "de" ? "Konto erstellen" : "Röyxatdan ötiş")} onSwitch={() => update(mode === "register" ? "login" : "register")}>
        {forgot ? (
          <div className="space-y-6">
            <p className="text-sm leading-7 text-neutral-700 dark:text-neutral-300">
              {locale === "de"
                ? "Geben Sie Ihre E-Mail-Adresse ein. Wir senden Ihnen einen Link zum Zurücksetzen Ihres Passworts."
                : "E-mail manzilingizni kiriting. Parolingizni tiklaş uçun sizga havola yuboramiz."}
            </p>
            <AuthEmailRequestForm locale={locale} mode="forgot" />
            <div className="pt-4 text-center">
              <button
                type="button"
                onClick={() => update("login")}
                className="font-bold! underline! decoration-neutral-400 decoration-2 underline-offset-4"
              >
                {locale === "de" ? "Zurück" : "Kirişga qaytiş"}
              </button>
            </div>
          </div>
        ) : login ? (
          <>
            <GoogleOneTap locale={locale} />
            <PublicLoginForm locale={locale} onForgotPassword={() => update("forgot")} />
          </>
        ) : (
          <PublicRegisterForm locale={locale} />
        )}
      </AuthShell>
    </AuthModal>
  );
}
