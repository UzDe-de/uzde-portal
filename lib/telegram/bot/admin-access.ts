import "server-only";

// Only explicitly configured individual Telegram user IDs are allowed.
export function telegramAdminIds(): string[] {
  const raw = process.env.TELEGRAM_ADMIN_IDS?.trim();
  if (!raw) return [];
  const values = raw.split(",").map(value => value.trim());
  // A malformed configuration grants no access at all.
  if (values.length > 10 || values.some(value =>
    !/^[1-9]\d{0,15}$/.test(value) || !Number.isSafeInteger(Number(value)))) return [];
  return [...new Set(values)];
}

export function isTelegramAdmin(id: string | number): boolean {
  return telegramAdminIds().includes(String(id));
}
