import "server-only";

export class TelegramDeliveryError extends Error {
  constructor(public readonly status: number, public readonly retryAfter?: number) { super("Telegram delivery failed"); }
}

export async function sendBotMessage(chatId: number, text: string, keyboard?: object, parseMode?: "HTML", protectContent = false): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("Telegram token missing");
  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, reply_markup: keyboard, parse_mode: parseMode, protect_content: protectContent || undefined, link_preview_options: { is_disabled: true } }),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  const result = await response.json() as { ok?: boolean; error_code?: number; parameters?: { retry_after?: number } };
  if (!response.ok || result.ok !== true) throw new TelegramDeliveryError(result.error_code ?? response.status, result.parameters?.retry_after);
}
