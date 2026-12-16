import type { BotLocale } from "./types";

const entries = [
  { command: "/talks", uz: "UzDe. Talks", de: "UzDe. Talks" },
  { command: "/myregistrations", uz: "Röyxatdan ötişlarim", de: "Meine Anmeldungen" },
  { command: "/contact", uz: "Biz bilan boǵlaşiş", de: "Kontakt" },
  { command: "/inquiries", uz: "Murojaatlarim", de: "Meine Anfragen" },
  { command: "/notifications", uz: "Bildirişnomalar", de: "Benachrichtigungen" },
  { command: "/settings", uz: "Sozlamalar", de: "Einstellungen" },
  { command: "/website", uz: "UzDe. veb-sayti", de: "UzDe. Website" },
] as const;

export function menuCommand(text: string): string | undefined {
  if (text === "Bekor qiliş" || text === "Abbrechen") return "/cancel";
  return entries.find(entry => text === entry.uz || text === entry.de)?.command;
}

// The native keyboard remains available behind the keyboard icon, without forcing it open.
export function mainKeyboard(locale: BotLocale) {
  const buttons = entries.map(entry => ({ text: entry[locale] }));
  return {
    keyboard: [buttons.slice(0, 2), buttons.slice(2, 4), buttons.slice(4, 6), buttons.slice(6)],
    resize_keyboard: true,
    is_persistent: false,
  };
}

export function contactKeyboard(locale: BotLocale) {
  return {
    keyboard: [
      [{ text: locale === "de" ? "Telefonnummer teilen" : "Telefon raqamimni yuboriş", request_contact: true }],
      [{ text: locale === "de" ? "Abbrechen" : "Bekor qiliş" }],
    ],
    resize_keyboard: true,
    one_time_keyboard: true,
  };
}
