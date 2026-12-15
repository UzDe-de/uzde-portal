import "server-only";
import {getDb} from "@/lib/db";
import {drainBotOutbox} from "./outbox";
import {talksMessage} from "./talks-message";
import type {BotMessage} from "./types";
const escapeHtml = (value:string) => value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
function normalizePhone(value:string, contact:boolean):string|null {
 if(!/^\+?[0-9 ()-]+$/.test(value))return null;
 const compact=value.replace(/[ ()-]/g,"");
 const phone=contact&&!compact.startsWith("+")?`+${compact}`:compact;
 return /^\+[1-9][0-9]{6,14}$/.test(phone)?phone:null;
}
export async function handleBotMessage(m:BotMessage, updateId:number) {
 const id=m.from.id, text=(m.text??"").trim();
 const [command, payload]=text.split(/\s+/);
 const baseCmd=command.split("@")[0].toLowerCase();
 const cmd=baseCmd==="/start" && /^register_\d{1,18}$/.test(payload??"")
  ? `/${payload}`
  : baseCmd;
 const firstName=typeof m.from.first_name==="string" ? m.from.first_name.trim().slice(0,128) : "";
 const c=await getDb().connect(); let reply=""; let html=false; let keyboard:object={remove_keyboard:true};
 try {
 await c.query("BEGIN"); await c.query("SELECT pg_advisory_xact_lock($1::bigint)",[id]);
 const seen=await c.query("INSERT INTO telegram_processed_updates(id) VALUES($1) ON CONFLICT DO NOTHING RETURNING id",[updateId]);
 if(!seen.rowCount){await c.query("COMMIT");return;}
 const u=await c.query("INSERT INTO telegram_bot_users(telegram_user_id,chat_id,locale,first_name) VALUES($1,$1,$2,$3) ON CONFLICT(telegram_user_id) DO UPDATE SET last_seen_at=NOW(),first_name=COALESCE(NULLIF(EXCLUDED.first_name,''),telegram_bot_users.first_name) RETURNING locale,first_name,broadcast_opt_in",[id,"uz",firstName]);
 const de=u.rows[0].locale==="de"; const t=(uz:string,german:string)=>de?german:uz;
 const phonePrompt=t("Telefon raqamingiz tadbir bilan boǵliq aloqa uçun kerak.\n\nTelefon raqamingizni xalqaro formatda kiriting.\n\nMasalan:\n+49 151 12345678\n+998 90 1234567","Deine Telefonnummer wird für die Kommunikation zur Veranstaltung benötigt.\n\nGib deine Telefonnummer im internationalen Format ein.\n\nBeispiele:\n+49 151 12345678\n+998 90 1234567");
 const phoneKeyboard={remove_keyboard:true};
 const draft=(await c.query("SELECT * FROM uzde_talks_drafts WHERE telegram_user_id=$1",[id])).rows[0];
 if(cmd==="/uz"||cmd==="/de"){await c.query("UPDATE telegram_bot_users SET locale=$2 WHERE telegram_user_id=$1",[id,cmd.slice(1)]);reply=cmd==="/uz"?"Özbek tili tanlandi.":"Deutsch ausgewählt.";keyboard={inline_keyboard:[[{text:"UzDe Talks",callback_data:"/talks"}]]};}
 else if(cmd==="/cancel"){await c.query("DELETE FROM uzde_talks_drafts WHERE telegram_user_id=$1",[id]);reply=t("Bekor qilindi.","Abgebrochen.");}
 else if(cmd==="/subscribe"||cmd==="/unsubscribe"){await c.query("UPDATE telegram_bot_users SET broadcast_opt_in=$2,broadcast_consent_at=CASE WHEN $2 THEN NOW() ELSE NULL END WHERE telegram_user_id=$1",[id,cmd==="/subscribe"]);reply=t("Sozlama saqlandi.","Einstellung gespeichert.");}
 else if(cmd==="/start" && text.split(/\s+/)[1]!=="talks"){
 const name=u.rows[0].first_name;
 reply=t(`Salom${name?", "+name:""}!\nUzDe. — Germaniyadagi vatandoşlar platformasi.\n\nKerakli bölimni tanlang.`,`Hallo${name?", "+name:""}!\nUzDe. — die Plattform für die usbekische Community in Deutschland.\n\nWähle einen Bereich.`);
 keyboard={inline_keyboard:[[{text:t("UzDe. ilovasini oçiş","UzDe. öffnen"),url:"https://t.me/UzDeAppBot/app"}],[{text:"UzDe Talks",callback_data:"/talks"},{text:t("Tadbirlar","Veranstaltungen"),callback_data:"/events"}],[{text:t("Sozlamalar","Einstellungen"),callback_data:"/settings"},{text:t("Yordam","Hilfe"),callback_data:"/help"}]]};
 } else if(cmd==="/settings" || cmd==="/notifications"){
 reply=t(`Sozlamalar\nTil: Özbekça\nBildirişnomalar: ${u.rows[0].broadcast_opt_in?"yoqilgan":"öçirilgan"}`,`Einstellungen\nSprache: Deutsch\nBenachrichtigungen: ${u.rows[0].broadcast_opt_in?"aktiv":"inaktiv"}`);
 keyboard={inline_keyboard:[[{text:"Özbekça",callback_data:"/uz"},{text:"Deutsch",callback_data:"/de"}],[{text:t("Obuna","Abonnieren"),callback_data:"/subscribe"},{text:t("Obunani bekor qiliş","Abbestellen"),callback_data:"/unsubscribe"}]]};
 } else if(cmd==="/events"){
 reply=t("Tadbirlar\nUzDe Talks va boshqa tadbirlarni UzDe. orqali köring.","Veranstaltungen\nEntdecke UzDe Talks und weitere Veranstaltungen.");
 keyboard={inline_keyboard:[[{text:"UzDe Talks",callback_data:"/talks"}],[{text:t("Barça tadbirlar","Alle Veranstaltungen"),url:`https://uzde.de/${de?"de":"uz"}/events`}]]};
 } else if(cmd==="/talks"||cmd==="/start"){
 const events=(await c.query("SELECT t.id,t.title,t.description,t.starts_at,EXISTS(SELECT 1 FROM uzde_talks_participants p WHERE p.talk_id=t.id AND p.telegram_user_id=$1) AS registered FROM uzde_talks t WHERE t.enabled AND t.starts_at>NOW() ORDER BY t.starts_at LIMIT 5",[id])).rows;
 html=true;
 reply=events.length?`<b>${t("UzDe Talks · Navbatdagi uçraşuvlar","UzDe Talks · Kommende Treffen")}</b>\n\n`+events.map((e,i)=>`<b>${i+1}. ${escapeHtml(String(e.title).slice(0,350))}</b>\n\n${e.description?.trim()?escapeHtml(Array.from(e.description.trim()).slice(0,280).join(""))+"\n\n":""}${new Date(e.starts_at).toLocaleString("de-DE",{timeZone:"Europe/Berlin",dateStyle:"medium",timeStyle:"short"})} DE\n${new Date(e.starts_at).toLocaleString("de-DE",{timeZone:"Asia/Tashkent",dateStyle:"medium",timeStyle:"short"})} UZ\n\n${e.registered?t("✓ Röyxatdan ötgansiz","✓ Bereits angemeldet"):t("Röyxatdan ötiş oçiq","Anmeldung offen")}`).join("\n\n━━━━━━━━━━━━━━━━━━\n\n"):t("Hozirça rejalashtirilgan uçraşuv yöq.","Derzeit sind keine Treffen geplant.");
 keyboard={inline_keyboard:[...events.map((e,i)=>[{text:(events.length>1?`${i+1}. `:"")+(e.registered?t("Uçraşuv ma’lumotlari","Teilnahmeinformationen"):t("Röyxatdan ötiş","Anmelden")),callback_data:`/register_${e.id}`}]),[{text:"UzDe.",url:"https://t.me/UzDeAppBot/app"}]]};
 } else if(/^\/register_\d{1,18}$/.test(cmd)){
 const eventId=cmd.slice(10); const e=(await c.query("SELECT * FROM uzde_talks WHERE id=$1 AND enabled AND starts_at>NOW()",[eventId])).rows[0];
 if(!e)reply=t("Tadbir yopilgan.","Anmeldung geschlossen.");else {const r=await c.query("SELECT 1 FROM uzde_talks_participants WHERE talk_id=$1 AND telegram_user_id=$2",[eventId,id]);if(r.rowCount){html=true; ({body:reply,keyboard}=talksMessage(e,de,u.rows[0].first_name,"existing"));}else {await c.query("INSERT INTO uzde_talks_drafts(telegram_user_id,talk_id) VALUES($1,$2) ON CONFLICT(telegram_user_id) DO UPDATE SET talk_id=$2,step=0,full_name=NULL,phone=NULL,location=NULL",[id,eventId]);reply=t("Ism va familiyangizni kiriting.","Vor- und Nachname eingeben.");}}
 } else if(cmd==="/app"){reply=t("UzDe. ilovasini oçing.","Öffne die UzDe. App.");keyboard={inline_keyboard:[[{text:"UzDe.",url:"https://t.me/UzDeAppBot/app"}]]};}
 else if(draft && !cmd.startsWith("/")){
 if(draft.step===0){if(text.length<3||text.length>120||!text.includes(" "))reply=t("Ism va familiyangizni kiriting.","Vor- und Nachname eingeben.");else {await c.query("UPDATE uzde_talks_drafts SET full_name=$2,step=1 WHERE telegram_user_id=$1",[id,text]);reply=phonePrompt;keyboard=phoneKeyboard;}}
 else if(draft.step===1){const phone=m.contact?(m.contact.user_id===id&&typeof m.contact.phone_number==="string"?normalizePhone(m.contact.phone_number,true):null):normalizePhone(text,false);if(!phone){reply=t("Telefon raqami notöǵri formatda kiritildi.\n\n","Die Telefonnummer hat ein ungültiges Format.\n\n")+phonePrompt;keyboard=phoneKeyboard;}else {await c.query("UPDATE uzde_talks_drafts SET phone=$2,step=2 WHERE telegram_user_id=$1",[id,phone]);reply=t("Davlat va şaharingizni kiriting.\n\nMasalan: Germaniya, Hamburg.","Gib dein Land und deine Stadt ein.\n\nBeispiel: Deutschland, Hamburg.");}}
 else if(draft.step===2){if(text.length<3||text.length>160)reply=t("Davlat va şaharingizni kiriting.\n\nMasalan: Germaniya, Hamburg.","Gib dein Land und deine Stadt ein.\n\nBeispiel: Deutschland, Hamburg.");else {await c.query("UPDATE uzde_talks_drafts SET location=$2,step=3 WHERE telegram_user_id=$1",[id,text]);html=true;reply=t('<b>Röyxatdan ötişni tasdiqlaş</b>\n\nMa’lumotlaringiz faqat uçraşuvni taşkil etiş va siz bilan boǵlaniş uçun işlatiladi.\n\n<a href="https://uzde.de/uz/privacy">Maxfiylik siyosati</a>','<b>Anmeldung bestätigen</b>\n\nDeine Daten werden ausschließlich zur Organisation des Treffens und zur Kontaktaufnahme verwendet.\n\n<a href="https://uzde.de/de/privacy">Datenschutzerklärung</a>');}}
 } else if(cmd==="/confirm"&&draft?.step===3){const e=(await c.query("SELECT * FROM uzde_talks WHERE id=$1 AND enabled AND starts_at>NOW() FOR UPDATE",[draft.talk_id])).rows[0];if(!e)reply=t("Tadbir yopilgan.","Anmeldung geschlossen.");else {await c.query("INSERT INTO uzde_talks_participants(talk_id,telegram_user_id,full_name,phone,location) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING",[draft.talk_id,id,draft.full_name,draft.phone,draft.location]);html=true; ({body:reply,keyboard}=talksMessage(e,de,u.rows[0].first_name,"registered"));}await c.query("DELETE FROM uzde_talks_drafts WHERE telegram_user_id=$1",[id]);}
 else reply=t("Yordam\n/start — Asosiy menyu\n/app — UzDe. ilovasi\n/talks — UzDe Talks\n/events — Tadbirlar\n/settings — Sozlamalar\n/cancel — Joriy röyxatdan ötişni bekor qiliş\n/subscribe — Bildirişnomalarga obuna\n/unsubscribe — Obunani bekor qiliş","Hilfe\n/start — Hauptmenü\n/app — UzDe. App\n/talks — UzDe Talks\n/events — Veranstaltungen\n/settings — Einstellungen\n/cancel — Laufende Anmeldung abbrechen\n/subscribe — Benachrichtigungen abonnieren\n/unsubscribe — Abo beenden");
 if(draft?.step===2 && !cmd.startsWith("/") && text.length>=3 && text.length<=160) keyboard={inline_keyboard:[[{text:t("Tasdiqlaş","Bestätigen"),callback_data:"/confirm"},{text:t("Bekor qiliş","Abbrechen"),callback_data:"/cancel"}]]};
 if(reply) await c.query("INSERT INTO telegram_bot_outbox(chat_id,body,keyboard,dedupe_key,parse_mode) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING",[id,reply,JSON.stringify(keyboard),`update:${updateId}`,html?"HTML":null]);
 await c.query("COMMIT");
 }catch(e){await c.query("ROLLBACK");throw e;}finally{c.release();}
 await drainBotOutbox(5);
}
