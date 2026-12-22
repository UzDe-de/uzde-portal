import "server-only";
import type { PoolClient } from "pg";
import type { BotLocale } from "./types";
import { notifyInquiryAdmins } from "./admin-inbox";
import { serviceInquiryLabel, serviceIdFromCommand } from "../../services/service-inquiry";
import type { ServiceLookup } from "../../services/professional-service-model";

export type InquiryKind = "contact" | "talk_question";
export type Composition = { kind: InquiryKind; talk_id: string | null; service_id: string | null };
const privacy = (locale: BotLocale) => `https://uzde.de/${locale}/privacy`;

export function inquiryPrompt(kind: InquiryKind, locale: BotLocale, lookup: ServiceLookup, serviceId: string | null = null) {
  const de = locale === "de";
  if (kind === "contact" && serviceId) {
    const title = serviceInquiryLabel(serviceId, locale, lookup).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return [
      `<b>${de ? "Dienstleistungsanfrage" : "Xizmat böyiça murojaat"}</b>\n${title}`,
      de ? "Beschreibe in einer Nachricht, wobei du Unterstützung brauchst. Wenn relevant, nenne die Ausgangssituation und deinen gewünschten Zeitrahmen." : "Qanday yordam kerakligini bitta xabarda yozing. Zarur bölsa, mavjud holat va sizga qulay muddatni ham körsating.",
      de ? "Bitte sende keine Passwörter, Zugangsdaten oder vertraulichen Dokumente. Wir antworten über Telegram." : "Parol, kiriş ma’lumotlari yoki maxfiy hujjatlarni yubormang. Telegram orqali javob beramiz.",
      `<a href="${privacy(locale)}">${de ? "Datenschutzerklärung" : "Maxfiylik qoidalari"}</a>`,
    ].join("\n\n");
  }
  const instruction = kind === "contact"
    ? (de
      ? "Schreibe deine Frage, deinen Vorschlag oder dein Anliegen klar und vollständig in einer einzigen Nachricht."
      : "Savol, taklif yoki murojaatingizni aniq va töliq qilib, bitta xabarda yozing.")
    : (de
      ? "Schreibe deine Frage zum Treffen klar und vollständig in einer einzigen Nachricht."
      : "Uçraşuv mavzusiga oid savolingizni aniq va töliq qilib, bitta xabarda yozing.");
  const guideLink = `<a href="https://uzde.de/${locale}/telegram/how-to-ask">${de ? "Leitfaden zum Fragenstellen" : "Savol beriş qöllanmasi"}</a>`;
  const recommendation = kind === "contact"
    ? (de ? `Wenn du eine Frage hast, empfehlen wir dir den ${guideLink}.` : `Savol yuborayotgan bölsangiz, ${guideLink} bilan tanişib çiqing.`)
    : (de ? `Lies gern vorher den ${guideLink}.` : `Savol berişdan oldin ${guideLink} bilan tanişib çiqişingizni tavsiya qilamiz.`);
  const delivery = kind === "contact"
    ? (de ? "Deine Nachricht wird an das UzDe.-Team weitergeleitet. Wir antworten über Telegram." : "Xabaringiz UzDe. jamoasiga yuboriladi. Telegram orqali javob beramiz.")
    : (de ? "Deine Frage wird an das UzDe.-Team weitergeleitet." : "Savolingiz UzDe. jamoasiga yuboriladi.");
  return [instruction, recommendation, delivery, `<a href="${privacy(locale)}">${de ? "Datenschutzerklärung" : "Maxfiylik qoidalari"}</a>`].join("\n\n");
}

export async function beginComposition(client: PoolClient, userId: number, kind: InquiryKind, talkId: string | null, lookup: ServiceLookup, serviceId: string | null = null) {
  if (serviceId !== null && (kind !== "contact" || !serviceIdFromCommand(`/svc_${serviceId}`, lookup))) {
    throw new Error("Invalid service inquiry");
  }
  await client.query(
    "INSERT INTO telegram_bot_compositions(telegram_user_id,kind,talk_id,service_id) VALUES($1,$2,$3,$4)",
    [userId, kind, talkId, serviceId],
  );
}

export async function saveInquiry(client: PoolClient, userId: number, composition: Composition, body: string, lookup: ServiceLookup): Promise<"saved" | "closed" | "limited" | "invalid"> {
  if (!body || body.length > 3000 || body.includes("\0")) return "invalid";
  if (composition.kind === "talk_question") {
    const event = await client.query("SELECT id FROM uzde_talks WHERE id=$1 AND enabled AND starts_at>NOW() FOR SHARE", [composition.talk_id]);
    if (!event.rowCount) {
      await client.query("DELETE FROM telegram_bot_compositions WHERE telegram_user_id=$1", [userId]);
      return "closed";
    }
  }
  const count = await client.query<{ total: number }>("SELECT COUNT(*)::int AS total FROM telegram_bot_inquiries WHERE telegram_user_id=$1 AND created_at>NOW()-interval '1 hour'", [userId]);
  if (count.rows[0].total >= 10) return "limited";
  const inserted = await client.query<{ id: string }>("INSERT INTO telegram_bot_inquiries(telegram_user_id,kind,talk_id,body,service_id) VALUES($1,$2,$3,$4,$5) RETURNING id", [userId, composition.kind, composition.talk_id, body, composition.service_id]);
  await notifyInquiryAdmins(client,inserted.rows[0].id,lookup);
  await client.query("DELETE FROM telegram_bot_compositions WHERE telegram_user_id=$1", [userId]);
  return "saved";
}

export async function inquiryHistory(client: PoolClient, userId: number, locale: BotLocale, lookup: ServiceLookup) {
  const de = locale === "de";
  const rows = (await client.query<{
    id: string; kind: InquiryKind; title: string | null; body: string; answer_text: string | null; service_id: string | null;
    reviewed_at: Date | null; sent_at: Date | null; failed_at: Date | null;
  }>(`SELECT i.id,i.kind,t.title,i.body,i.answer_text,i.reviewed_at,o.sent_at,o.failed_at,i.service_id
    FROM telegram_bot_inquiries i LEFT JOIN uzde_talks t ON t.id=i.talk_id
    LEFT JOIN telegram_bot_outbox o ON o.id=i.answer_outbox_id
    WHERE i.telegram_user_id=$1 ORDER BY i.created_at DESC,i.id DESC LIMIT 5`, [userId])).rows;
  const short = (value: string, limit: number) => value.length > limit ? value.slice(0, limit - 1) + "…" : value;
  return rows.length ? (de ? "Meine Anfragen · Letzte 5" : "Murojaatlarim · Sönggi 5 ta") + "\n\n" + rows.map(row => {
    const category = row.service_id ? (de ? "Dienstleistung" : "Xizmat") : row.kind === "contact" ? (de ? "Kontakt" : "Murojaat") : "UzDe. Talks";
    const status = row.sent_at ? (de ? "Beantwortet" : "Javob berildi")
      : row.failed_at ? (de ? "Antwort konnte nicht zugestellt werden" : "Javob yetkazilmadi")
      : row.answer_text ? (de ? "Antwort wird zugestellt" : "Javob yuborilmoqda")
      : row.reviewed_at ? (de ? "Gelesen" : "Körib çiqildi")
      : (de ? "Eingegangen" : "Qabul qilindi");
    return [`#${row.id} · ${category} · ${status}`, row.service_id ? short(serviceInquiryLabel(row.service_id, locale, lookup), 100) : row.title ? short(row.title, 100) : "", short(row.body, 240), row.answer_text ? (de ? "Antwort: " : "Javob: ") + short(row.answer_text, 180) : ""].filter(Boolean).join("\n");
  }).join("\n\n────────────\n\n") : (de ? "Du hast noch keine Anfragen gesendet." : "Hali murojaat yoki savol yubormagansiz.");
}
