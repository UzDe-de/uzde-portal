import "server-only";
import { getDb } from "@/lib/db";
import type { BotLocale } from "./types";

export async function touchBotUser(id: number, locale: BotLocale): Promise<BotLocale> {
  const result = await getDb().query<{ locale: BotLocale }>(`
    INSERT INTO telegram_bot_users (telegram_user_id, chat_id, locale)
    VALUES ($1, $1, $2)
    ON CONFLICT (telegram_user_id) DO UPDATE SET last_seen_at = NOW()
    RETURNING locale
  `, [id, locale]);
  return result.rows[0].locale;
}

export async function setBotConsent(id: number, enabled: boolean): Promise<void> {
  await getDb().query(`UPDATE telegram_bot_users
    SET broadcast_opt_in = $2, broadcast_consent_at = CASE WHEN $2 THEN NOW() ELSE NULL END
    WHERE telegram_user_id = $1`, [id, enabled]);
}
