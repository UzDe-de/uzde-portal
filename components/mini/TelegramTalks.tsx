"use client";
import { useEffect, useState } from "react";
import Script from "next/script";
import styles from "./TelegramTalks.module.css";
import { ShoppingBag, Briefcase, Newspaper, BookOpen, Plane, CalendarDays, ArrowUpRight, House, LayoutGrid, UserRound, Package, Building2, HeartHandshake, Handshake, Send } from "lucide-react";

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
 const homeModules = [{ icon: Newspaper, path: "news", uz: "Yangiliklar", de: "News" }, { icon: Briefcase, path: "jobs", uz: "Iş", de: "Jobs" }, { icon: Handshake, path: "services", uz: "Xizmatlar", de: "Services" }, { icon: UserRound, path: "specialists", uz: "Mutaxassislar", de: "Fachkräfte" }, { icon: Send, path: "telegram", uz: "TG Guruhlar", de: "TG-Gruppen" }, { icon: CalendarDays, path: "events", uz: "Tadbirlar", de: "Events" }, { icon: BookOpen, path: "guide", uz: "Germaniyada yaşaş qöllanmasi", de: "Ratgeber: Leben in Deutschland" }];
 const platformModules = [{ icon: ShoppingBag, path: "market", uz: "Market", de: "Market" }, { icon: Plane, path: "safar", uz: "Sayohat", de: "Reisen" }, { icon: Package, path: "safar?service=parcel", uz: "Poçta", de: "Sendungen" }, { icon: Building2, path: "places", uz: "Taşkilotlar", de: "Organisationen" }, { icon: HeartHandshake, path: "support", uz: "Qöllab-quvvatlaş", de: "Unterstützen" }];
 const date = (value: string, zone: string) => new Intl.DateTimeFormat(de ? "de-DE" : "uz-UZ", { dateStyle: "medium", timeStyle: "short", timeZone: zone }).format(new Date(value));
 const talksVisible = tab === "home" || tab === "talks";
 const modules = tab === "home" ? homeModules : platformModules;
 return (
  <main className={styles.shell} data-theme={ready ? (dark ? "dark" : "light") : undefined}>
   <Script src="https://telegram.org/js/telegram-web-app.js" strategy="afterInteractive" onReady={() => {
    const app = telegram();
    if (!app?.initData) { setStatus("outside"); return; }
    setDark(app.colorScheme === "dark");
    setReady(true);
   }} onError={() => setStatus("error")} />
   <div className={styles.container}>
    <header className={styles.header}>
     <span className={styles.brand}>UzDe<span>.</span></span>
     <div className={styles.languages} role="group" aria-label={t("Til", "Sprache")}>
      {[false,true].map(value => <button key={String(value)} type="button" aria-pressed={de===value} onClick={() => setDe(value)}>{value ? "DE" : "UZ"}</button>)}
     </div>
    </header>
    {talksVisible && <div className={tab === "home" ? styles.homeLead : styles.talksPage}>
     {tab === "home" ? <section className={styles.intro}>
      <h1 className={styles.headline}>{data?.firstName ? `${t("Salom", "Hallo")}, ${data.firstName}!` : t("Xuş kelibsiz!", "Willkommen!")}</h1>
      <p className={styles.introText}>{t("Germaniyadagi vatandoşlar platformasi", "Deine Plattform in Deutschland")}</p>
     </section> : <h1 className={styles.headline}>{t("Tadbirlar", "Veranstaltungen")}</h1>}
     <section className={styles.talks} aria-label="UzDe. Talks" aria-live="polite">
      <div className={styles.talksHeader}>
       <h2 className={styles.talksBrand}>UzDe<span>.</span> Talks</h2>
       <CalendarDays aria-hidden="true" className={styles.talksIcon} strokeWidth={1.6}/>
      </div>
      {status === "loading" && <p className={styles.talksStatus}>{t("Yuklanmoqda…", "Wird geladen…")}</p>}
      {status === "outside" && <>
       <p className={styles.talksStatus}>{t("Navbatdagi uçraşuvlar va röyxatdan ötiş", "Kommende Treffen und Anmeldung")}</p>
       <button type="button" className={styles.talkAction} onClick={() => open("https://t.me/UzDeAppBot", true)}>{t("Telegram orqali oçiş", "In Telegram öffnen")}<ArrowUpRight aria-hidden="true"/></button>
      </>}
      {status === "error" && <p className={styles.talksStatus}>{t("Ilovani Telegram orqali qayta oçing.", "Bitte öffne die App erneut in Telegram.")}</p>}
      {status === "ok" && !data?.events.length && <p className={styles.talksStatus}>{t("Hozirça rejalashtirilgan uçraşuv yöq.", "Derzeit keine geplanten Treffen.")}</p>}
      {status === "ok" && (tab === "home" ? data?.events.slice(0, 1) : data?.events)?.map(event => (
       <article key={event.id} className={styles.talkCard}>
        <h3 className={styles.talkTitle}>{event.title}</h3>
        {event.description && <p className={styles.talkDescription}>{event.description}</p>}
        <div className={styles.talkMeta}>
         <p><span>DE</span><time dateTime={event.starts_at}>{date(event.starts_at,"Europe/Berlin")}</time></p>
         <p><span>UZ</span><time dateTime={event.starts_at}>{date(event.starts_at,"Asia/Tashkent")}</time></p>
         <p><span>{event.duration_minutes} min</span><span>{t("Onlayn", "Online")} · Microsoft Teams</span></p>
        </div>
        {event.registered && <p className={styles.registered}>{t("Röyxatdan ötgansiz", "Du bist angemeldet")}</p>}
        <button type="button" className={styles.talkAction} onClick={() => event.registered && event.meeting_url ? open(event.meeting_url) : open(`https://t.me/UzDeAppBot?start=register_${event.id}`, true)}>{event.registered ? t("Uçraşuvga qöşiliş", "Teilnehmen") : t("Bot orqali röyxatdan ötiş", "Im Bot anmelden")}<ArrowUpRight aria-hidden="true"/></button>
       </article>
      ))}
      {tab === "home" && (data?.events.length ?? 0) > 1 && <button type="button" className={styles.allTalks} onClick={() => { setTab("talks"); window.scrollTo(0, 0); }}>{t("Barça uçraşuvlar", "Alle Treffen")}<ArrowUpRight aria-hidden="true"/></button>}
     </section>
    </div>}
    {(tab === "home" || tab === "services") && <section className={styles.modulesSection}>
     {tab === "home" ? <h2 className={styles.sectionTitle}>{t("Asosiy bölimlar", "Hauptbereiche")}</h2> : <h1 className={styles.headline}>{t("Platforma", "Plattform")}</h1>}
     <div className={tab === "home" ? `${styles.grid} ${styles.homeGrid}` : styles.grid}>
      {modules.map(({icon: Icon,path,uz,de: german}) => <button key={path} type="button" onClick={() => open(`https://uzde.de/${de ? "de" : "uz"}/${path}`)} className={path === "guide" ? `${styles.moduleCard} ${styles.guideCard}` : styles.moduleCard}>
       <Icon className={styles.moduleIcon} aria-hidden="true" strokeWidth={1.65}/>
       <span className={styles.moduleLabel}>{t(uz,german)}</span>
       <ArrowUpRight className={styles.moduleArrow} aria-hidden="true" strokeWidth={1.75}/>
      </button>)}
     </div>
    </section>}
    {tab === "profile" && <section className={styles.profile}>
     <h1 className={styles.headline}>{t("Profil", "Profil")}</h1>
     <div className={styles.profileCard}>
      <UserRound className={styles.profileIcon} aria-hidden="true" strokeWidth={1.6}/>
      <h2>{data?.firstName || t("Telegram foydalanuvçisi", "Telegram-Nutzer")}</h2>
      <p>{t("UzDe ID va Telegram hisobini boǵlaş hali mavjud emas.", "Die Verknüpfung mit UzDe ID ist noch nicht verfügbar.")}</p>
      <button type="button" className={styles.primaryAction} onClick={() => open("https://t.me/UzDeAppBot", true)}>{t("Botni oçiş", "Bot öffnen")}<ArrowUpRight aria-hidden="true"/></button>
     </div>
    </section>}
   </div>
   <nav aria-label={t("Asosiy navigatsiya", "Hauptnavigation")} className={styles.nav}>
    <div className={styles.navInner}>
     {([{ id: "home", icon: House, label: t("Boş sahifa", "Start") }, { id: "talks", icon: CalendarDays, label: t("Tadbirlar", "Events") }, { id: "services", icon: LayoutGrid, label: t("Platforma", "Plattform") }, { id: "profile", icon: UserRound, label: "Profil" }] as const).map(({ id, icon: Icon, label }) => <button key={id} type="button" aria-current={tab === id ? "page" : undefined} onClick={() => { setTab(id); window.scrollTo(0, 0); }} className={styles.navItem}>
      <span className={styles.navIcon}><Icon aria-hidden="true" strokeWidth={1.8}/></span><span className={styles.navLabel}>{label}</span>
     </button>)}
    </div>
   </nav>
  </main>
 );
}
