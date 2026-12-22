import { BotActionForm } from "@/components/admin/bot/BotActionForm";
import { requireAdmin } from "@/lib/auth/admin";
import { getDb } from "@/lib/db";
import { queueInquiryAnswer, validInquiryAnswer } from "@/lib/telegram/bot/inquiry-answer";
import { getLocale } from "next-intl/server";
import { revalidatePath } from "next/cache";
import { Link } from "@/i18n/navigation";
import { serviceInquiryLabel } from "@/lib/services/service-inquiry";
import { loadServiceLookup } from "@/lib/services/professional-service-repository";

type InboxRow = {
  id: string;
  kind: "contact" | "talk_question";
  talk_title: string | null;
  service_id: string | null;
  first_name: string | null;
  telegram_user_id: string;
  locale: "uz" | "de";
  body: string;
  created_at: Date;
  reviewed_at: Date | null;
  answer_text: string | null;
  sent_at: Date | null;
  failed_at: Date | null;
};
type Filters = { kind?: string; status?: string; page?: string };
const limit = 20;
const field = "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-white/15 dark:bg-white/5";
const button = "rounded-lg border border-current/20 px-3 py-2 text-sm font-medium";

export default async function BotInbox({ searchParams }: { searchParams: Promise<Filters> }) {
  const locale = await getLocale() === "de" ? "de" : "uz";
  await requireAdmin(locale);
  const de = locale === "de";
  const t = (uz: string, german: string) => de ? german : uz;
  const path = `/${locale}/admin/bot/inbox`;
  const filters = await searchParams;
  const kind = filters.kind === "contact" || filters.kind === "talk_question" || filters.kind === "service" ? filters.kind : "all";
  const status = filters.status === "new" || filters.status === "reviewed" || filters.status === "answered" ? filters.status : "all";

  async function review(form: FormData) {
    "use server";
    await requireAdmin(locale);
    const id = String(form.get("id") ?? "");
    if (!/^\d{1,18}$/.test(id)) throw new Error("Invalid inquiry");
    const result = await getDb().query("UPDATE telegram_bot_inquiries SET reviewed_at=COALESCE(reviewed_at,NOW()) WHERE id=$1", [id]);
    if (!result.rowCount) throw new Error("Missing inquiry");
    revalidatePath(path);
  }

  async function answer(form: FormData) {
    "use server";
    await requireAdmin(locale);
    const id = String(form.get("id") ?? "");
    const body = String(form.get("answer") ?? "").trim();
    if (!/^\d{1,18}$/.test(id) || !validInquiryAnswer(body) || form.get("confirm") !== "on") throw new Error("Invalid answer");
    const client = await getDb().connect();
    try {
      await client.query("BEGIN");
      const result = await queueInquiryAnswer(client,id,body);
      if (result !== "queued") throw new Error("Already answered or missing inquiry");
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally { client.release(); }
    revalidatePath(path);
  }

  const db = getDb();
  const lookup = await loadServiceLookup(db);
  const where = `($1='all'
    OR ($1='service' AND i.kind='contact' AND i.service_id IS NOT NULL)
    OR ($1='contact' AND i.kind='contact' AND i.service_id IS NULL)
    OR ($1='talk_question' AND i.kind='talk_question')) AND ($2='all'
    OR ($2='new' AND i.reviewed_at IS NULL)
    OR ($2='reviewed' AND i.reviewed_at IS NOT NULL AND i.answer_text IS NULL)
    OR ($2='answered' AND i.answer_text IS NOT NULL))`;
  const count = (await db.query<{ total: number }>(`SELECT COUNT(*)::int AS total FROM telegram_bot_inquiries i WHERE ${where}`, [kind,status])).rows[0].total;
  const pages = Math.max(1, Math.ceil(count / limit));
  const requested = Number(filters.page);
  const page = Number.isSafeInteger(requested) && requested > 0 ? Math.min(requested, pages) : 1;
  const rows = (await db.query<InboxRow>(`SELECT i.id,i.kind,i.service_id,t.title AS talk_title,u.first_name,i.telegram_user_id,u.locale,i.body,i.created_at,i.reviewed_at,i.answer_text,o.sent_at,o.failed_at
    FROM telegram_bot_inquiries i JOIN telegram_bot_users u ON u.telegram_user_id=i.telegram_user_id
    LEFT JOIN uzde_talks t ON t.id=i.talk_id LEFT JOIN telegram_bot_outbox o ON o.id=i.answer_outbox_id
    WHERE ${where} ORDER BY i.created_at DESC,i.id DESC LIMIT $3 OFFSET $4`, [kind,status,limit,(page-1)*limit])).rows;
  const href = (nextKind: string, nextStatus: string, nextPage = 1) =>
    `/admin/bot/inbox?kind=${nextKind}&status=${nextStatus}&page=${nextPage}`;
  const kinds = [["all",t("Barçasi","Alle")],["talk_question",t("UzDe. Talks savollari","UzDe. Talks Fragen")],["contact",t("Umumiy murojaatlar","Kontaktanfragen")],["service",t("Xizmatlar","Dienstleistungsanfragen")]];
  const statuses = [["all",t("Barça holatlar","Alle Status")],["new",t("Yangi","Neu")],["reviewed",t("Körib çiqilgan","Gelesen")],["answered",t("Javob yozilgan","Antwort erfasst")]];

  return <main className="mx-auto max-w-5xl space-y-6 px-5 py-10 pb-28">
    <Link href="/admin/bot">← UzDe. Bot</Link>
    <h1 className="text-3xl font-semibold">{t("Savollar va murojaatlar","Fragen und Anfragen")}</h1>
    <nav aria-label={t("Xabar turi","Nachrichtenart")} className="flex flex-wrap gap-2">
      {kinds.map(([value,label])=><Link key={value} href={href(value,status)} aria-current={kind===value?"page":undefined} className={`${button} ${kind===value?"bg-emerald-700 !text-white":""}`}>{label}</Link>)}
    </nav>
    <nav aria-label={t("Holati","Status")} className="flex flex-wrap gap-2">
      {statuses.map(([value,label])=><Link key={value} href={href(kind,value)} aria-current={status===value?"page":undefined} className={`${button} ${status===value?"bg-emerald-700 !text-white":""}`}>{label}</Link>)}
    </nav>
    <p className="text-sm opacity-75">{count} {t("ta xabar","Nachrichten")}</p>
    {!rows.length && <p>{t("Xabarlar yöq.","Keine Nachrichten.")}</p>}
    {rows.map(row=>{
      const state=row.sent_at?t("Javob yetkazildi","Antwort zugestellt"):row.failed_at?t("Yetkazib bölmadi","Zustellung fehlgeschlagen"):row.answer_text?t("Yuboriş navbatida","Versand geplant"):row.reviewed_at?t("Körib çiqildi","Gelesen"):t("Yangi","Neu");
      return <article key={row.id} className="space-y-3 rounded-2xl border border-zinc-200 p-5 dark:border-white/15">
        <div className="flex flex-wrap justify-between gap-2 text-sm">
          <span className="font-semibold">#{row.id} · {row.service_id?t("Xizmat böyiça murojaat","Dienstleistungsanfrage"):row.kind==="contact"?t("Murojaat","Kontaktanfrage"):"UzDe. Talks"}</span>
          <span className={row.failed_at?"text-red-600 dark:text-red-400":"text-emerald-700 dark:text-emerald-400"}>{state}</span>
        </div>
        {row.service_id ? <h2 className="break-words font-semibold">{serviceInquiryLabel(row.service_id,locale,lookup)}</h2> : row.talk_title && <h2 className="break-words font-semibold">{row.talk_title}</h2>}
        <p className="break-words text-sm opacity-75">{row.first_name || t("Telegram foydalanuvçisi","Telegram-Nutzer")} · ID {row.telegram_user_id} · {row.locale.toUpperCase()} · {new Date(row.created_at).toLocaleString("de-DE",{timeZone:"Europe/Berlin",dateStyle:"medium",timeStyle:"short"})}</p>
        <p className="whitespace-pre-wrap break-words">{row.body}</p>
        {!row.reviewed_at && <BotActionForm action={review} de={de}><input type="hidden" name="id" value={row.id}/><button className={button}>{t("Körib çiqildi deb belgilash","Als gelesen markieren")}</button></BotActionForm>}
        {row.answer_text ? <div className="border-t border-current/15 pt-3"><p className="font-medium">{t("Javob","Antwort")}</p><p className="whitespace-pre-wrap break-words">{row.answer_text}</p></div> :
          <details className="border-t border-current/15 pt-3">
            <summary className="cursor-pointer font-medium">{t("Telegram orqali javob yozish","Über Telegram antworten")}</summary>
            <BotActionForm action={answer} de={de} className="mt-3 space-y-3">
              <input type="hidden" name="id" value={row.id}/>
              <label className="block">{t("Javob matni","Antworttext")}<textarea className={`mt-1 ${field}`} required rows={4} maxLength={3000} name="answer"/></label>
              <label className="flex items-start gap-2"><input type="checkbox" name="confirm" required className="mt-1"/>{t("Javobni ushbu foydalanuvçiga yuborişni tasdiqlayman.","Ich bestätige den Versand an diesen Nutzer.")}</label>
              <button className="rounded-lg bg-emerald-700 px-4 py-2 font-medium !text-white">{t("Yuboriş","Senden")}</button>
            </BotActionForm>
          </details>}
      </article>;
    })}
    {pages>1 && <nav aria-label={t("Sahifalar","Seiten")} className="flex items-center justify-between gap-3">
      {page>1?<Link className={button} href={href(kind,status,page-1)}>{t("Oldingi","Zurück")}</Link>:<span/>}
      <span>{page} / {pages}</span>
      {page<pages?<Link className={button} href={href(kind,status,page+1)}>{t("Keyingi","Weiter")}</Link>:<span/>}
    </nav>}
  </main>;
}
