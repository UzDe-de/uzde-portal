import "server-only";
import { randomBytes } from "node:crypto";
import type { PoolClient } from "pg";
import { isTelegramAdmin, telegramAdminIds } from "./admin-access";
import { queueInquiryAnswer, validInquiryAnswer } from "./inquiry-answer";
import type { BotLocale } from "./types";
import { serviceInquiryLabel } from "../../services/service-inquiry";
import type { ServiceLookup } from "../../services/professional-service-model";

type Inquiry = {
  id: string; kind: "contact" | "talk_question"; title: string | null; service_id: string | null;
  first_name: string | null; body: string; answer_text: string | null;
  reviewed_at: Date | null; locale: BotLocale;
};
type Draft = { inquiry_id: string; nonce: string; body: string | null };
type Reply = { body: string; keyboard?: object; admin: boolean };
const selectInquiry = `SELECT i.id,i.kind,i.body,i.answer_text,i.reviewed_at,i.service_id,
  u.first_name,u.locale,t.title FROM telegram_bot_inquiries i
  JOIN telegram_bot_users u ON u.telegram_user_id=i.telegram_user_id
  LEFT JOIN uzde_talks t ON t.id=i.talk_id`;

const short = (value: string, n: number) => value.length > n ? value.slice(0,n-1)+"…" : value;

function card(row: Inquiry, locale: BotLocale, lookup: ServiceLookup, fresh = false) {
  const de = locale === "de";
  const t = (uz: string, german: string) => de ? german : uz;
  const category = row.service_id ? t("Xizmat böyiça murojaat","Dienstleistungsanfrage") : row.kind === "talk_question" ? "UzDe. Talks" : t("Murojaat","Kontaktanfrage");
  const who = short(row.first_name || t("Telegram foydalanuvçisi","Telegram-Nutzer"),128);
  const state = row.answer_text !== null ? t("Javob yozilgan","Antwort erfasst")
    : row.reviewed_at ? t("Körib çiqildi","Gelesen") : t("Yangi","Neu");
  const body = [
    `${fresh ? "📩 " : ""}${category} #${row.id} · ${state}`,
    `${t("Foydalanuvçi","Nutzer")}: ${who} · ${row.locale.toUpperCase()}`,
    row.service_id ? `${t("Xizmat","Dienstleistung")}: ${short(serviceInquiryLabel(row.service_id,locale,lookup),250)}` : row.title ? `${t("Tadbir","Veranstaltung")}: ${short(row.title,250)}` : "",
    `${t(row.kind === "talk_question" ? "Savol" : "Murojaat","Nachricht")}:\n${row.body}`,
  ].filter(Boolean).join("\n\n");
  const keyboard = {inline_keyboard:[
    ...(row.answer_text === null ? [[{text:t("↩ Javob beriş","↩ Antworten"),callback_data:`/admin_reply_${row.id}`}]] : []),
    ...(!row.reviewed_at ? [[{text:t("✓ Körib çiqildi","✓ Gelesen"),callback_data:`/admin_review_${row.id}`}]] : []),
    [{text:t("Admin panelida oçiş ↗","Im Adminbereich öffnen ↗"),url:`https://uzde.de/${locale}/admin/bot/inbox`}],
    [{text:t("Murojaatlar","Anfragen"),callback_data:"/admin_inbox"}],
  ]};
  return {body,keyboard};
}

// Save notification jobs in the same transaction as the new inquiry.
export async function notifyInquiryAdmins(client: PoolClient, inquiryId: string, lookup: ServiceLookup): Promise<void> {
  const ids = telegramAdminIds();
  if (!ids.length) return;
  const admins = (await client.query<{ chat_id: string; locale: BotLocale }>(
    "SELECT chat_id,locale FROM telegram_bot_users WHERE telegram_user_id=ANY($1::bigint[]) AND chat_id=telegram_user_id", [ids])).rows;
  if (!admins.length) return;
  const row = (await client.query<Inquiry>(selectInquiry+" WHERE i.id=$1",[inquiryId])).rows[0];
  if (!row) throw new Error("Missing newly saved inquiry");
  for (const admin of admins) {
    const message = card(row,admin.locale,lookup,true);
    await client.query(
      "INSERT INTO telegram_bot_outbox(chat_id,body,keyboard,dedupe_key,kind) VALUES($1,$2,$3,$4,'admin_inquiry') ON CONFLICT DO NOTHING",
      [admin.chat_id,message.body,JSON.stringify(message.keyboard),`inquiry-admin:${inquiryId}:${admin.chat_id}`]);
  }
}

export async function handleAdminInbox(
  client: PoolClient, adminId: number, locale: BotLocale,
  cmd: string, text: string, hasContact: boolean, userFlowActive: boolean, lookup: ServiceLookup,
): Promise<Reply | null> {
  const de = locale === "de";
  const t = (uz: string, german: string) => de ? german : uz;
  if (cmd === "/admin_id") {
    return {body:`${t("Sizning Telegram ID raqamingiz","Deine Telegram-ID")}: ${adminId}`,admin:false};
  }
  const adminCommand = cmd.startsWith("/admin_");
  if (!isTelegramAdmin(adminId)) {
    return adminCommand ? {body:t("Ruxsat yöq.","Kein Zugriff."),admin:false} : null;
  }
  const response = (body: string, keyboard?: object): Reply => ({body,keyboard,admin:true});
  // The caller already holds a per-user transaction advisory lock.
  const expired = await client.query("DELETE FROM telegram_bot_admin_replies WHERE admin_id=$1 AND expires_at<=NOW()",[adminId]);
  const draft = (await client.query<Draft>("SELECT inquiry_id,nonce,body FROM telegram_bot_admin_replies WHERE admin_id=$1",[adminId])).rows[0];
  const cancel = async () => { await client.query("DELETE FROM telegram_bot_admin_replies WHERE admin_id=$1",[adminId]); };
  const cancelButton = (nonce: string) => ({text:t("Bekor qiliş","Abbrechen"),callback_data:`/admin_cancel_${nonce}`});
  const draftKeyboard = (d: Draft) => ({inline_keyboard:[
    ...(d.body !== null ? [[{text:t("✓ Tasdiqlaş va yuboriş","✓ Bestätigen und senden"),callback_data:`/admin_send_${d.nonce}`}],
      [{text:t("Tahrirlaş","Bearbeiten"),callback_data:`/admin_edit_${d.nonce}`}]] : []),
    [cancelButton(d.nonce)],
  ]});
  const expiredMessage=t("Bu javob oynasi eskirgan. Murojaatni qayta oçing.","Dieser Antwortdialog ist abgelaufen. Öffne die Anfrage erneut.");
  if (draft) {
    if (cmd === "/cancel" || cmd === "/admin_cancel" || cmd === `/admin_cancel_${draft.nonce}`) {
      await cancel();
      return response(t("Javob bekor qilindi. Heç qanday xabar yuborilmadi.","Antwort abgebrochen. Es wurde nichts gesendet."));
    }
    if (cmd === `/admin_send_${draft.nonce}` && draft.body !== null) {
      const result = await queueInquiryAnswer(client,draft.inquiry_id,draft.body);
      await cancel();
      if (result === "queued") return response(t(`#${draft.inquiry_id} · Javob yuboriş navbatiga qöşildi. Yetkaziliş holatini admin panelida körişingiz mumkin.`,`#${draft.inquiry_id} · Antwort wurde eingeplant. Den Zustellstatus findest du im Adminbereich.`));
      return response(t("Murojaat topilmadi yoki unga avval javob berilgan. Xabar yuborilmadi.","Anfrage fehlt oder wurde bereits beantwortet. Es wurde nichts gesendet."));
    }
    if (cmd === `/admin_edit_${draft.nonce}` && draft.body !== null) {
      // Rotate the confirmation token so old preview buttons cannot send a newer draft.
      const nonce = randomBytes(12).toString("hex");
      await client.query("UPDATE telegram_bot_admin_replies SET body=NULL,nonce=$2,expires_at=NOW()+interval '30 minutes' WHERE admin_id=$1",[adminId,nonce]);
      return response(t("Yangi javob matnini yozing.","Schreibe den neuen Antworttext."),draftKeyboard({...draft,nonce,body:null}));
    }
    if (cmd.startsWith("/")) return response(t("Avval joriy javobni yakunlang yoki bekor qiling.","Schließe zuerst die aktuelle Antwort ab oder brich sie ab."),draftKeyboard(draft));
    if (draft.body !== null) return response(t("Javob tayyor. Uni tasdiqlang, tahrirlang yoki bekor qiling.","Die Antwort ist bereit. Bestätige, bearbeite oder verwirf sie."),draftKeyboard(draft));
    if (hasContact || !validInquiryAnswer(text)) return response(t("Javobni bitta matnli xabarda, 3000 belgidan oşirmasdan yozing.","Schreibe die Antwort in einer Textnachricht mit höchstens 3000 Zeichen."),draftKeyboard(draft));
    await client.query("UPDATE telegram_bot_admin_replies SET body=$2,expires_at=NOW()+interval '30 minutes' WHERE admin_id=$1",[adminId,text]);
    return response(t(`#${draft.inquiry_id} · Yuboriladigan javobni tekşiring:\n\n${text}`,`#${draft.inquiry_id} · Prüfe die zu sendende Antwort:\n\n${text}`),draftKeyboard({...draft,body:text}));
  }

  if (!adminCommand) {
    if (expired.rowCount && !userFlowActive && !cmd.startsWith("/")) return response(expiredMessage);
    return null;
  }
  if (cmd === "/admin_inbox") {
    const rows = (await client.query<Inquiry>(selectInquiry+" WHERE i.answer_text IS NULL ORDER BY i.created_at DESC,i.id DESC LIMIT 10")).rows;
    if (!rows.length) return response(t("Javob kutilayotgan murojaatlar yöq.","Keine offenen Anfragen."));
    const body = t("Javob kutilayotgan murojaatlar · Sönggi 10 ta","Offene Anfragen · Letzte 10")+"\n\n"+
      rows.map(row=>`#${row.id} · ${row.service_id?short(serviceInquiryLabel(row.service_id,locale,lookup),100):row.kind==="talk_question"?"UzDe. Talks":t("Murojaat","Kontakt")}\n${short(row.body,220)}`).join("\n\n");
    return response(body,{inline_keyboard:[
      ...rows.map(row=>[{text:`#${row.id} · ${t("Oçiş","Öffnen")}`,callback_data:`/admin_open_${row.id}`}]),
      [{text:t("Admin paneli","Adminbereich"),url:`https://uzde.de/${locale}/admin/bot/inbox`}],
    ]});
  }
  const match = /^\/admin_(open|reply|review)_(\d{1,18})$/.exec(cmd);
  if (!match) return response(expiredMessage);
  const [,action,id] = match;
  const row = (await client.query<Inquiry>(selectInquiry+" WHERE i.id=$1",[id])).rows[0];
  if (!row) return response(t("Murojaat topilmadi.","Anfrage nicht gefunden."));
  if (action === "open") return {...card(row,locale,lookup),admin:true};
  if (action === "review") {
    await client.query("UPDATE telegram_bot_inquiries SET reviewed_at=COALESCE(reviewed_at,NOW()) WHERE id=$1",[id]);
    return response(t(`#${id} · Körib çiqildi.`,`#${id} · Als gelesen markiert.`),card({...row,reviewed_at:new Date()},locale,lookup).keyboard);
  }
  if (row.answer_text !== null) return response(t("Bu murojaatga avval javob berilgan.","Diese Anfrage wurde bereits beantwortet."));
  if (userFlowActive) return response(t("Avval faol röyxatdan ötiş yoki murojaat jarayonini yakunlang yoki /cancel orqali bekor qiling.","Schließe zuerst die laufende Anmeldung oder Anfrage ab oder brich sie mit /cancel ab."));
  const nonce = randomBytes(12).toString("hex");
  await client.query("INSERT INTO telegram_bot_admin_replies(admin_id,inquiry_id,nonce) VALUES($1,$2,$3)",[adminId,id,nonce]);
  return response(card(row,locale,lookup).body+"\n\n"+t("Javob matnini bitta xabarda yozing. Keyin uni tasdiqlaysiz.","Schreibe die Antwort in einer Nachricht. Danach bestätigst du sie."),draftKeyboard({inquiry_id:id,nonce,body:null}));
}
