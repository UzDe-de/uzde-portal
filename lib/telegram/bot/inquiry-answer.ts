import "server-only";
import type { PoolClient } from "pg";

export function validInquiryAnswer(text: string): boolean {
  return text.trim().length > 0 && text.length <= 3000 && !text.includes("\0");
}

// Called inside the caller's transaction, after authorization.
// The row lock serializes replies from the website and all Telegram admins.
export async function queueInquiryAnswer(
  client: PoolClient, id: string, rawBody: string,
): Promise<"queued" | "missing" | "answered" | "invalid"> {
  const body = rawBody.trim();
  if (!/^\d{1,18}$/.test(id) || !validInquiryAnswer(body)) return "invalid";
  const row = (await client.query<{
    chat_id: string; locale: string; kind: string; answer_text: string | null;
  }>(`SELECT u.chat_id,u.locale,i.kind,i.answer_text FROM telegram_bot_inquiries i
      JOIN telegram_bot_users u ON u.telegram_user_id=i.telegram_user_id
      WHERE i.id=$1 FOR UPDATE OF i`, [id])).rows[0];
  if (!row) return "missing";
  if (row.answer_text !== null) return "answered";
  const heading = row.locale === "de"
    ? (row.kind === "talk_question" ? "UzDe. Talks · Antwort auf deine Frage" : "UzDe. · Antwort auf deine Anfrage")
    : (row.kind === "talk_question" ? "UzDe. Talks · Savolingizga javob" : "UzDe. · Murojaatingizga javob");
  const outbox = await client.query<{ id: string }>(
    "INSERT INTO telegram_bot_outbox(chat_id,body,dedupe_key,kind) VALUES($1,$2,$3,'reply') RETURNING id",
    [row.chat_id, `${heading} #${id}\n\n${body}`, `inquiry-answer:${id}`]);
  await client.query(
    "UPDATE telegram_bot_inquiries SET reviewed_at=COALESCE(reviewed_at,NOW()),answer_text=$2,answered_at=NOW(),answer_outbox_id=$3 WHERE id=$1",
    [id,body,outbox.rows[0].id]);
  return "queued";
}
