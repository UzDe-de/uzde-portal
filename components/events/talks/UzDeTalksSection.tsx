import TalksOrbitalGraphic from "./TalksOrbitalGraphic";
import type { SupportedEventLocale } from "../../../types/event";
import type { PublicTalk } from "@/lib/events/talks-repository";

export default function UzDeTalksSection({ locale, headingClassName, talks }: { locale: SupportedEventLocale; headingClassName: string; talks: PublicTalk[] }) {
  const uz = locale === "uz";
  const t = (a: string, b: string) => uz ? a : b;
  const date = (value: Date) => new Intl.DateTimeFormat(uz ? "uz-UZ" : "de-DE", { dateStyle: "full", timeZone: "Europe/Berlin" }).format(value);
  const time = (value: Date, timeZone: string) => new Intl.DateTimeFormat("de-DE", { hour: "2-digit", minute: "2-digit", timeZone }).format(value);
  return (
    <section aria-labelledby="uzde-talks-title" className="isolate overflow-hidden relative left-1/2 w-screen -translate-x-1/2 rounded-none bg-[#eae9e1] p-4 sm:static sm:w-auto sm:translate-x-0 sm:rounded-3xl text-[#142e27] sm:p-8 lg:p-8 dark:bg-[#102b2a] dark:text-[#f1f0e9]">
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="min-w-0 w-full">
          <p className="text-xs font-semibold uppercase tracking-[0.16em]">{t("Mustaqil intellektual taşabbus", "Eine unabhängige Wissensinitiative")}</p>
          <div className="mt-2 flex items-center justify-center gap-3 sm:gap-6">
            <h2 id="uzde-talks-title" className={`${headingClassName} text-[clamp(1.75rem,6.5vw,7rem)] font-semibold leading-none tracking-tight`}>UzDe. Talks</h2>
            <div className="w-[clamp(3.5rem,9vw,9rem)] shrink-0 text-[#142e27] dark:text-[#bcd4c6]"><TalksOrbitalGraphic /></div>
          </div>
          <p className={`${headingClassName} mt-2 text-xl sm:text-2xl`}>{t("Bilim çegaralarni bilmaydi.", "Wissen kennt keine Grenzen.")}</p>
          <p className="mt-2 text-sm leading-6 opacity-80">{t("Ilmiy tafakkur, tajriba va ǵoyalar almashinuvi.", "Wissenschaftliches Denken, Erfahrungs- und Ideenaustausch.")}</p>
        </div>
      </div>
      <div className="mt-4 space-y-4 sm:mt-5">
        {talks.map((talk, index) => (
          <article key={talk.id} className="border-t border-current/20 pt-4 sm:rounded-2xl sm:border-0 sm:bg-[#142e27] sm:p-8 sm:text-[#f1f0e9] lg:p-7 sm:dark:border-0 sm:dark:bg-transparent">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-current/20 pb-3 text-[10px] font-medium uppercase tracking-wide sm:gap-3 sm:border-[#bcd4c6]/30 sm:pb-4 sm:text-xs sm:tracking-wider sm:text-[#bcd4c6]">
              <span>{index === 0 ? t("Navbatdagi uçraşuv", "Nächstes Treffen") : t("Kelgusi uçraşuv", "Kommendes Treffen")}</span>
              <span className="text-[#28583e] dark:text-[#d3edb9] sm:text-[#d3edb9]">{t("Röyxatdan ötiş oçiq", "Anmeldung offen")}</span>
            </div>
            <div className="grid gap-4 pt-4 sm:gap-8 sm:pt-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12">
              <div className="contents sm:block">
                <h3 className={`${headingClassName} break-words text-[clamp(1.4rem,2.8vw,3rem)] sm:text-[clamp(1.75rem,2.8vw,3rem)] leading-[1.08] [text-wrap:balance]`}>{talk.title}</h3>
                <p className="max-w-3xl whitespace-pre-line break-words text-sm leading-relaxed opacity-90 sm:mt-5 sm:text-base sm:text-[#d4e2d9] sm:opacity-100">{talk.description}</p>
                {(talk.guests.length > 0 || talk.moderator_name) && (
                  <dl className="grid grid-cols-1 gap-2 border-y border-current/20 py-2 sm:mt-4 sm:grid-cols-2 sm:gap-3 sm:border-[#bcd4c6]/25 sm:py-3">
                    {[
                      ...talk.guests.map(guest => ({ label: t("Mehmon", "Gast"), ...guest })),
                      { label: t("Moderator", "Moderation"), name: talk.moderator_name, profile: talk.moderator_profile },
                    ].filter(person => person.name).map((person, index) => (
                      <div key={`${person.label}-${index}`} className="min-w-0">
                        <dt className="text-[11px] font-medium uppercase tracking-wider opacity-80 sm:text-[#bcd4c6] sm:opacity-100">{person.label}</dt>
                        <dd className="mt-1 break-words text-sm font-semibold">
                          {person.profile ? <a href={`/${locale}/specialists/${person.profile}`} className="text-inherit! hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d3edb9]">{person.name} <span aria-hidden="true" className="text-current sm:text-[#d3edb9]">↗</span></a> : person.name}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
                <div className="order-last max-w-xl space-y-2 sm:mt-5 sm:order-none">
                <a href={`https://t.me/UzDeAppBot?start=register_${talk.id}`} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center justify-between gap-3 rounded-lg bg-[#142e27] px-4 py-3 text-sm font-semibold text-white! transition-colors hover:bg-[#28583e] dark:bg-[#d3edb9] dark:text-[#142e27]! sm:bg-[#d3edb9] sm:px-5 sm:text-base sm:text-[#142e27]! sm:hover:bg-white sm:hover:text-[#142e27]! sm:dark:hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d3edb9] motion-reduce:transition-none">
                  {t("Telegram Bot orqali juda oson röyxatdan öting", "Ganz einfach über den Telegram-Bot anmelden")}<span aria-hidden="true" className="shrink-0 text-current">↗</span>
                </a>
                <p className="text-xs leading-5 opacity-80 sm:text-[#bcd4c6] sm:opacity-100">{t("Uçraşuv havolasi röyxatdan ötganingizdan söng Telegram orqali yuboriladi.", "Den Teilnahmelink erhältst du nach der Anmeldung über Telegram.")}</p>
                </div>
              </div>
              <div className="min-w-0 space-y-3 sm:space-y-5 lg:border-l lg:border-[#bcd4c6]/30 lg:pl-8">
                <dl className="grid grid-cols-2 gap-3 text-sm sm:gap-4">
                  <div className="col-span-2"><dt className="opacity-80 sm:text-[#bcd4c6] sm:opacity-100">{t("Sana", "Datum")}</dt><dd className="mt-1 text-base font-semibold sm:text-xl">{date(talk.starts_at)}</dd></div>
                  <div><dt className="opacity-80 sm:text-[#bcd4c6] sm:opacity-100">{t("Germaniya", "Deutschland")}</dt><dd className="mt-1 text-2xl tabular-nums">{time(talk.starts_at, "Europe/Berlin")}</dd></div>
                  <div><dt className="opacity-80 sm:text-[#bcd4c6] sm:opacity-100">{t("Özbekiston", "Usbekistan")}</dt><dd className="mt-1 text-2xl tabular-nums">{time(talk.starts_at, "Asia/Tashkent")}</dd></div>
                  <div><dt className="opacity-80 sm:text-[#bcd4c6] sm:opacity-100">Format</dt><dd className="mt-1">{t("Onlayn", "Online")} · Microsoft Teams</dd></div>
                  <div><dt className="opacity-80 sm:text-[#bcd4c6] sm:opacity-100">{t("Davomiyligi", "Dauer")}</dt><dd className="mt-1">{talk.duration_minutes} {t("daqiqa", "Min.")}</dd></div>
                </dl>

              </div>
            </div>
          </article>
        ))}
        {!talks.length && <p className="border-t border-current/20 pt-5 text-sm">{t("Hozirça rejalashtirilgan uçraşuv yöq.", "Derzeit sind keine Treffen geplant.")}</p>}
      </div>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.14em]">{t("Ilm. Tafakkur. Taraqqiyot.", "Wissenschaft. Denken. Fortschritt.")}</p>
    </section>
  );
}
