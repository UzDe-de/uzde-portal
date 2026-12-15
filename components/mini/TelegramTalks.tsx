"use client";
import { useEffect, useState } from "react";
import Script from "next/script";
import { ShoppingBag, Briefcase, Newspaper, BookOpen, Plane, CalendarDays, ArrowUpRight, House, LayoutGrid, UserRound, Package, Building2, HeartHandshake, Wrench, Send } from "lucide-react";

type WebApp = { initData: string; colorScheme: string; ready: () => void; expand: () => void; close: () => void; openTelegramLink: (url: string) => void; openLink: (url: string) => void; onEvent: (event: string, callback: () => void) => void; offEvent: (event: string, callback: () => void) => void };
const telegram = () => (window as Window & { Telegram?: { WebApp?: WebApp } }).Telegram?.WebApp;
type Talk = { id: string; title: string; description: string; starts_at: string; duration_minutes: number; registered: boolean; meeting_url: string | null };
type Data = { firstName: string; events: Talk[] };
export default function TelegramTalks({ de: initialDe }: { de: boolean }) {
 const [tab, setTab] = useState<"home" | "talks" | "services" | "profile">("home");
 const [de, setDe] = useState(initialDe);
 const [ready, setReady] = useState(false);
 const [dark, setDark] = useState(false);
 const [data, setData] = useState<Data | null>(null);
 const [status, setStatus] = useState<"loading" | "outside" | "error" | "ok">("loading");
 const t = (uz: string, german: string) => de ? german : uz;
 useEffect(() => {
  if (!ready) return;
  const app = telegram();
  if (!app?.initData) return;
  app.ready(); app.expand();
  const theme = () => setDark(app.colorScheme === "dark");
  app.onEvent("themeChanged", theme);
  let active = true;
  const load = async () => {
   try {
    const res = await fetch("/api/telegram/mini", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ initData: app.initData }), cache: "no-store" });
    if (!res.ok) throw new Error("Request failed");
    const value: Data = await res.json(); if (active) { setData(value); setStatus("ok"); }
   } catch { if (active) { setData(null); setStatus("error"); } }
  };
  void load();
  const refresh = () => { if (document.visibilityState === "visible") void load(); };
  document.addEventListener("visibilitychange", refresh);
  return () => { active = false; app.offEvent("themeChanged", theme); document.removeEventListener("visibilitychange", refresh); };
 }, [ready]);
 const open = (url: string, bot = false) => { const app = telegram(); if (app?.initData) { if (bot) { app.openTelegramLink(url); app.close(); } else app.openLink(url); } else window.location.assign(url); };
 const homeModules = [{ icon: Newspaper, path: "news", uz: "Yangiliklar", de: "News" }, { icon: BookOpen, path: "guide", uz: "Qöllanma", de: "Ratgeber" }, { icon: Briefcase, path: "jobs", uz: "Iş", de: "Jobs" }, { icon: Wrench, path: "services", uz: "Xizmatlar", de: "Services" }, { icon: UserRound, path: "specialists", uz: "Mutaxassislar", de: "Fachkräfte" }, { icon: Send, path: "telegram", uz: "TG Guruhlar", de: "TG-Gruppen" }, { icon: CalendarDays, path: "events", uz: "Tadbirlar", de: "Events" }];
 const platformModules = [{ icon: ShoppingBag, path: "market", uz: "Market", de: "Market" }, { icon: Plane, path: "safar", uz: "Sayohat", de: "Reisen" }, { icon: Package, path: "safar?service=parcel", uz: "Poçta", de: "Sendungen" }, { icon: Building2, path: "places", uz: "Taşkilotlar", de: "Organisationen" }, { icon: HeartHandshake, path: "support", uz: "Qöllab-quvvatlaş", de: "Unterstützen" }];
 const date = (value: string, zone: string) => new Intl.DateTimeFormat(de ? "de-DE" : "uz-UZ", { dateStyle: "medium", timeStyle: "short", timeZone: zone }).format(new Date(value));
 return <main className="min-h-dvh" style={{ background: dark ? "#020617" : "#f8fafc", color: dark ? "#f8fafc" : "#0f172a", paddingTop: "max(16px, var(--tg-content-safe-area-inset-top, 0px))", paddingBottom: "calc(100px + max(var(--tg-safe-area-inset-bottom, 0px), var(--tg-content-safe-area-inset-bottom, 0px)))" }}>
  <Script src="https://telegram.org/js/telegram-web-app.js" strategy="afterInteractive" onReady={() => {
          const app = telegram();
          if (!app?.initData) {
            setStatus("outside");
            return;
          }
          setDark(app.colorScheme === "dark");
          setReady(true);
        }} onError={() => setStatus("error")} />
  <div className="mx-auto max-w-lg space-y-6 px-5">
   <header className="flex items-center justify-between"><span className="text-3xl font-semibold tracking-tight">UzDe<span className="text-emerald-500">.</span></span><div className="flex gap-1 rounded-xl border border-slate-400/30 p-1">{[false,true].map(value => <button key={String(value)} type="button" aria-pressed={de===value} onClick={() => setDe(value)} className={`min-h-10 rounded-lg px-3 text-sm ${de===value ? "bg-emerald-700 text-white" : ""}`}>{value ? "DE" : "UZ"}</button>)}</div></header>
   {tab === "home" && <section><h1 className="text-2xl font-semibold">{data?.firstName ? `${t("Salom", "Hallo")}, ${data.firstName}!` : t("Xuş kelibsiz!", "Willkommen!")}</h1><p className="mt-1 text-sm opacity-75">{t("Germaniyadagi vatandoşlar platformasi", "Deine Plattform in Deutschland")}</p></section>}
   {(tab === "home" || tab === "talks") && <section className="space-y-3" aria-live="polite"><h2 className="text-lg font-semibold">{tab === "talks" ? t("Tadbirlar", "Veranstaltungen") : "UzDe Talks"}</h2>{tab === "talks" && <h3 className="text-base font-semibold">UzDe Talks</h3>}
   {status === "loading" && <p>{t("Yuklanmoqda…", "Wird geladen…")}</p>}
   {status === "outside" && <button className="rounded-xl bg-emerald-700 px-4 py-3 text-white" onClick={() => open("https://t.me/UzDeAppBot", true)}>{t("Telegram orqali oçiş", "In Telegram öffnen")}</button>}
   {status === "error" && <p>{t("Ilovani Telegram orqali qayta oçing.", "Bitte öffne die App erneut in Telegram.")}</p>}
   {status === "ok" && !data?.events.length && <p>{t("Hozirça rejalashtirilgan uçraşuv yöq.", "Derzeit keine geplanten Treffen.")}</p>}
   {status === "ok" && (tab === "home" ? data?.events.slice(0, 1) : data?.events)?.map(event => <article key={event.id} className="space-y-3 rounded-2xl border border-emerald-500/20 bg-emerald-950 p-5 text-white"><p className="text-xs font-medium uppercase tracking-wide text-emerald-300">{t("Uçraşuv", "Treffen")}</p><h3 className="text-xl font-semibold">{event.title}</h3><p className="whitespace-pre-line text-sm text-emerald-50">{event.description}</p><p className="text-sm">DE · {date(event.starts_at,"Europe/Berlin")}<br/>UZ · {date(event.starts_at,"Asia/Tashkent")}<br/>{event.duration_minutes} min · Microsoft Teams</p>{event.registered && <p className="text-sm text-emerald-300">{t("Röyxatdan ötgansiz", "Du bist angemeldet")}</p>}<button className="min-h-12 w-full rounded-xl bg-emerald-700 px-4 py-3 font-medium" onClick={() => event.registered && event.meeting_url ? open(event.meeting_url) : open(`https://t.me/UzDeAppBot?start=register_${event.id}`, true)}>{event.registered ? t("Uçraşuvga qöşiliş", "Teilnehmen") : t("Bot orqali röyxatdan ötiş", "Im Bot anmelden")}</button></article>)}
   {tab === "home" && (data?.events.length ?? 0) > 1 && <button className="min-h-11 text-sm font-medium underline" onClick={() => setTab("talks")}>{t("Barça uçraşuvlar", "Alle Treffen")}</button>}
   </section>}
   {(tab === "home" || tab === "services") && <section className="space-y-3"><h2 className="text-lg font-semibold">{tab === "home" ? t("Asosiy bölimlar", "Hauptbereiche") : t("Platforma", "Plattform")}</h2><div className="grid grid-cols-2 gap-3">{(tab === "home" ? homeModules : platformModules).map(({icon: Icon,path,uz,de: german}) => <button key={path} onClick={() => open(`https://uzde.de/${de ? "de" : "uz"}/${path}`)} className={`flex min-h-24 flex-col items-start justify-between rounded-2xl border border-slate-400/30 p-4 text-left ${path === "support" || path === "events" ? "col-span-2" : ""}`}><Icon className="size-6 text-emerald-500"/><span className="flex w-full items-center justify-between gap-1 text-sm font-medium">{t(uz,german)}<ArrowUpRight className="size-4 shrink-0 opacity-60"/></span></button>)}</div></section>}
   {tab === "profile" && <section className="space-y-4"><h1 className="text-2xl font-semibold">{t("Profil", "Profil")}</h1><div className="rounded-2xl border border-slate-400/30 p-5"><UserRound className="mb-3 size-8 text-emerald-500"/><p className="font-semibold">{data?.firstName || t("Telegram foydalanuvçisi", "Telegram-Nutzer")}</p><p className="mt-2 text-sm opacity-75">{t("UzDe ID va Telegram hisobini boǵlaş hali mavjud emas.", "Die Verknüpfung mit UzDe ID ist noch nicht verfügbar.")}</p></div><button className="min-h-12 w-full rounded-xl border border-slate-400/30 px-4" onClick={() => open("https://t.me/UzDeAppBot", true)}>{t("Botni oçiş", "Bot öffnen")}</button></section>}
  </div>
  <nav aria-label={t("Asosiy navigatsiya", "Hauptnavigation")} className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-400/30" style={{ background: dark ? "#020617" : "#f8fafc", paddingBottom: "max(8px, var(--tg-safe-area-inset-bottom, 0px), var(--tg-content-safe-area-inset-bottom, 0px))" }}>
   <div className="mx-auto grid max-w-lg grid-cols-4 px-2 py-2">
    {([{ id: "home", icon: House, label: t("Boş sahifa", "Start") }, { id: "talks", icon: CalendarDays, label: t("Tadbirlar", "Veranstaltungen") }, { id: "services", icon: LayoutGrid, label: t("Platforma", "Plattform") }, { id: "profile", icon: UserRound, label: "Profil" }] as const).map(({ id, icon: Icon, label }) => <button key={id} type="button" aria-current={tab === id ? "page" : undefined} onClick={() => { setTab(id); window.scrollTo(0, 0); }} className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-xs font-medium focus-visible:outline-2 focus-visible:outline-emerald-500 ${tab === id ? (dark ? "bg-emerald-950 text-emerald-300" : "bg-emerald-100 text-emerald-800") : "opacity-75"}`}><Icon aria-hidden="true" className="size-5"/>{label}</button>)}
   </div>
  </nav></main>;
}
