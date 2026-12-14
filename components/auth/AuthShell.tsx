import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";

type Props = Readonly<{ locale: "uz" | "de"; mode: "login" | "register" | "forgot"; title: string; children: ReactNode; onSwitch?: () => void }>;

export default function AuthShell({ locale, mode, title, children, onSwitch }: Props) {
  const de = locale === "de";
  const login = mode !== "register";
  const switchLabel = login ? (de ? "Konto erstellen" : "Röyxatdan ötiş") : (de ? "Anmelden" : "Kiriş");
  const switchLink = onSwitch ? (
    <button type="button" onClick={onSwitch} className="font-bold! underline! decoration-2 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">{switchLabel}</button>
  ) : (
    <Link replace href={login ? "/id/register" : "/id/login"} className="font-bold! underline! decoration-2 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">
      {login ? (de ? "Konto erstellen" : "Röyxatdan ötiş") : (de ? "Anmelden" : "Kiriş")}
    </Link>
  );
  const prompt = login ? (de ? "Noch kein Konto?" : "Hisobingiz yöqmi?") : (de ? "Bereits ein Konto?" : "Hisobingiz bormi?");
  return (
    <main className="bg-[#f5f5f5] px-4 py-8 dark:bg-neutral-950 sm:px-8 lg:py-12 group-[.auth-modal]:bg-transparent group-[.auth-modal]:p-0">
      <div className="mx-auto grid max-w-[1240px] overflow-hidden rounded-[16px] group-[.auth-modal]:rounded-none lg:group-[.auth-modal]:rounded-[16px] bg-white dark:bg-neutral-900 lg:grid-cols-2">
        <aside className="flex min-h-[300px] flex-col justify-between bg-[#ececec] px-8 pb-8 pt-12 sm:px-10 lg:min-h-[min(750px,80dvh)] lg:p-10 text-[#222] dark:bg-neutral-800 dark:text-white xl:p-14">
          <p className="text-xl font-medium">{de ? "Willkommen!" : "Xuş kelibsiz!"}</p>
          <div className="flex flex-1 items-center justify-center gap-3 py-5 lg:gap-5 lg:py-12">
            <span className="text-[clamp(2.25rem,12vw,3rem)] font-bold tracking-tight lg:text-6xl xl:text-7xl">UzDe.</span>
            <svg aria-hidden="true" viewBox="0 0 120 120" className="size-[clamp(88px,34vw,128px)] shrink-0 lg:size-28 xl:size-36">
              <circle cx="60" cy="60" r="60" fill="#a7efce" />
              <circle cx="60" cy="60" r="49" fill="none" stroke="#087c62" strokeWidth="6" />
              <circle cx="43" cy="49" r="7" fill="#087c62" />
              <circle cx="77" cy="49" r="7" fill="#087c62" />
              <path d="M35 69 Q60 105 85 69" fill="none" stroke="#087c62" strokeWidth="6" />
            </svg>
          </div>
          <p className="text-sm text-neutral-700 dark:text-neutral-300">{prompt} {switchLink}</p>
        </aside>
        <section className="min-w-0 px-8 pb-10 pt-8 sm:p-10 lg:px-8 lg:pb-12 lg:pt-12 xl:p-14">
          <h1 className="mb-6 lg:mb-8 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">{title}</h1>
          {children}
          <Link href="/" className="mt-6 inline-block group-[.auth-modal]:hidden text-sm text-slate-600 underline-offset-4 hover:underline dark:text-slate-300">{de ? "Zur Startseite" : "Boş sahifaga qaytiş"}</Link>
        </section>
      </div>
    </main>
  );
}
