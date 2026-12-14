"use client";

import {
  useActionState,
  useState,
} from "react";
import { Eye, EyeOff } from "lucide-react";

import {
  googleLoginAction,
  publicLoginAction,
  type PublicLoginState,
} from "@/app/[locale]/id/login/actions";

const initialPublicLoginState: PublicLoginState = {
  error: null,
  errorField: null,
};

type PublicLoginFormProps = Readonly<{
  locale: "uz" | "de";
  returnTo?: string;
  onForgotPassword?: () => void;
}>;

export default function PublicLoginForm({
  locale,
  returnTo = "/account",
  onForgotPassword,
}: PublicLoginFormProps) {
  const [
    state,
    formAction,
    pending,
  ] =
    useActionState(
      publicLoginAction,
      initialPublicLoginState,
    );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const copy =
    locale === "de"
      ? {
          email: "E-Mail",
          password: "Passwort",
          submit: "Anmelden",
          pending: "Anmeldung läuft…",
          google: "Mit Google anmelden",
          googleHint: "Neu hier? Erstellen Sie zuerst ein Konto, um Google zu verbinden.",
          or: "oder",
        }
      : {
          email: "E-mail",
          password: "Parol",
          submit: "Kirish",
          pending: "Kirilmoqda…",
          google: "Google orqali kirish",
          googleHint: "Yangi foydalanuvchimisiz? Google bilan hisob yaratish uchun avval ro‘yxatdan o‘ting.",
          or: "yoki",
        };

  const emailInvalid =
    state.errorField === "email" ||
    state.errorField === "credentials";

  const passwordInvalid =
    state.errorField === "password" ||
    state.errorField === "credentials";

  return (
    <div className="space-y-3 lg:space-y-4">
      <form
        action={formAction}
        className="space-y-3 lg:space-y-4"
        noValidate
      >
        <input
          type="hidden"
          name="locale"
          value={locale}
        />
        <input
          type="hidden"
          name="returnTo"
          value={returnTo}
        />

        <div>
          <label
            htmlFor="public-login-email"
            className="mb-1 lg:mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
          >
            {copy.email}
          </label>

          <input
            id="public-login-email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            aria-invalid={
              emailInvalid
                ? true
                : undefined
            }
            aria-describedby={
              state.error
                ? "public-login-error"
                : undefined
            }
            className={[
              "uzde-auth-input min-h-11 lg:min-h-12 w-full rounded-none border-b bg-transparent px-1 text-slate-950 outline-none focus-visible:outline-none transition focus:ring-0 dark:bg-transparent dark:text-white",
              emailInvalid
                ? "border-red-400 focus:border-red-500 dark:border-red-500/60"
                : "border-slate-300 focus:border-emerald-500 dark:border-slate-700",
            ].join(" ")}
          />
        </div>

        <div>
          <label
            htmlFor="public-login-password"
            className="mb-1 lg:mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
          >
            {copy.password}
          </label>

          <div className="relative">
<input
            id="public-login-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            aria-invalid={
              passwordInvalid
                ? true
                : undefined
            }
            aria-describedby={
              state.error
                ? "public-login-error"
                : undefined
            }
            className={["pr-12",
              "uzde-auth-input min-h-11 lg:min-h-12 w-full rounded-none border-b bg-transparent px-1 text-slate-950 outline-none focus-visible:outline-none transition focus:ring-0 dark:bg-transparent dark:text-white",
              passwordInvalid
                ? "border-red-400 focus:border-red-500 dark:border-red-500/60"
                : "border-slate-300 focus:border-emerald-500 dark:border-slate-700",
            ].join(" ")}
          />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={
                showPassword
                  ? (locale === "de" ? "Passwort verbergen" : "Parolni yashirish")
                  : (locale === "de" ? "Passwort anzeigen" : "Parolni ko‘rsatish")
              }
              aria-pressed={showPassword}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-500 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:text-slate-400 dark:hover:text-white"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {state.error && (
          <p
            id="public-login-error"
            role="alert"
            aria-live="polite"
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium leading-6 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
          >
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-16 w-full items-center justify-center rounded-lg bg-[#222] px-5 text-base font-medium text-white transition hover:bg-neutral-700 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending
            ? copy.pending
            : copy.submit}
        </button>

        <div className="flex justify-end pt-6 text-sm">
          <a
            href={`/${locale}/id/forgot-password`}
            onClick={(event) => {
              if (onForgotPassword) {
                event.preventDefault();
                onForgotPassword();
              }
            }}
            className="font-semibold! text-neutral-800 underline! decoration-neutral-400 decoration-2 underline-offset-4 hover:decoration-current dark:text-neutral-200"
          >
            {locale === "de"
              ? "Passwort vergessen?"
              : "Parolingizni unutdingizmi?"}
          </a>
        </div>

        {state.error && (
          <div className="text-right text-sm">
            <a
              href={`/${locale}/id/resend-verification`}
              className="underline underline-offset-4 text-neutral-600 dark:text-neutral-300"
            >
              {locale === "de"
                ? "Bestätigung erneut senden"
                : "Tasdiqlovçi xabarni qayta yuboriş"}
            </a>
          </div>
        )}
      </form>
      <div
        className="flex items-center gap-3"
        aria-hidden="true"
      >
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
          {copy.or}
        </span>
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
      </div>

      <form action={googleLoginAction}>
        <input
          type="hidden"
          name="locale"
          value={locale}
        />
        <input
          type="hidden"
          name="returnTo"
          value={returnTo}
        />

        <button
          type="submit"
          className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white px-5 text-sm font-bold text-slate-800 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-slate-700 dark:bg-transparent dark:text-white dark:hover:bg-slate-800"
        >
          <span
            aria-hidden="true"
            className="text-base font-black"
          >
            G
          </span>
          {copy.google}
        </button>
        <p className="mt-2 text-center text-xs leading-5 text-slate-500 dark:text-slate-400">{copy.googleHint}</p>
      </form>

    </div>
  );
}