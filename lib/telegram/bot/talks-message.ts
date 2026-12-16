import "server-only";

type Talk = {id: string | number; title: string; description: string; starts_at: string | Date; meeting_url: string; duration_minutes: number};
const escapeHtml = (s: string) => s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
export function talksMessage(talk: Talk, de: boolean, firstName: string | null, mode: "registered" | "existing" | "reminder") {
  const t = (uz:string, german:string) => de ? german : uz;
  const name = (firstName ?? "").replace(/\s+/g," ").trim().slice(0,128);
  const headline = mode === "reminder" ? t("UzDe. Talks boşlanişi yaqin!","dein UzDe. Talks beginnt bald!") : mode === "existing" ? t("siz avval röyxatdan ötgansiz!","du bist bereits angemeldet!") : t("röyxatdan muvaffaqiyatli ötdingiz!","du bist erfolgreich angemeldet!");
  const greeting = name ? `${name}, ${headline}` : headline.charAt(0).toUpperCase()+headline.slice(1);
  const date = new Date(talk.starts_at);
  const format = (zone:string) => {
    const value = new Intl.DateTimeFormat(de?"de-DE":"uz-Latn-UZ",{timeZone:zone,dateStyle:"full",timeStyle:"short"}).format(date);
    // Format only generated Uzbek date labels, not names or editorial content.
    return de ? value : value.replace(/sh/g,"ş").replace(/ch/g,"ç");
  };
  const body = [`<b>UzDe. Talks · #${escapeHtml(String(talk.id))}</b>`, `<b>${escapeHtml(greeting)}</b>`, `<b>${t("Uçraşuv mavzusi","Thema")}</b>\n${escapeHtml(talk.title)}`, escapeHtml(talk.description ?? ""), `🇩🇪 ${t("Germaniya","Deutschland")}: ${format("Europe/Berlin")}\n🇺🇿 ${t("Özbekiston","Usbekistan")}: ${format("Asia/Tashkent")}\n${t("Davomiyligi","Dauer")}: ${talk.duration_minutes} ${t("daqiqa","Minuten")}\nMicrosoft Teams`, `<b>${t("Uçraşuvga qanday qöşiliş mumkin?","Wie kannst du teilnehmen?")}</b>`, `<b>${t("Telefon yoki planşet","Smartphone oder Tablet")}</b>\n${t("Microsoft Teams ilovasini App Store yoki Google Play orqali oldindan yuklab oling.","Lade Microsoft Teams vorab aus dem App Store oder Google Play herunter.")}`, `<b>${t("Kompyuter","Computer")}</b>\n${t("Microsoft Edge yoki Google Chrome brauzeri orqali ilovani örnatmasdan ham qatnaşişingiz mumkin.","Du kannst auch ohne Installation über Microsoft Edge oder Google Chrome teilnehmen.")}`, t("Uçraşuvdan 5–10 daqiqa oldin ulanib, internet, mikrofon va ovozni tekşirib oling.","Verbinde dich 5–10 Minuten vorher und prüfe Internet, Mikrofon und Ton."), t("Sizni UzDe. Talks uçraşuvida kutamiz!","Wir freuen uns auf deine Teilnahme!")].filter(Boolean).join("\n\n");
  return {body,keyboard:{inline_keyboard:[[{text:t("Uçraşuvga qöşiliş","Am Treffen teilnehmen"),url:talk.meeting_url}],[{text:"App Store",url:"https://apps.apple.com/app/microsoft-teams/id1113153706"},{text:"Google Play",url:"https://play.google.com/store/apps/details?id=com.microsoft.teams"}]]}};
}
