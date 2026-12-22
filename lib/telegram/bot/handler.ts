import "server-only";
import {getDb} from "@/lib/db";
import {drainBotOutbox} from "./outbox";
import {talksMessage} from "./talks-message";
import type {BotMessage, BotLocale} from "./types";
import {mainKeyboard, contactKeyboard, menuCommand} from "./menu";
import {switchTarget, parseSwitchCommand, switchCallback, validSwitch} from "./flow-navigation";
import {handleAdminInbox} from "./admin-inbox";
import {beginComposition, inquiryPrompt, inquiryHistory, saveInquiry, type Composition} from "./inquiries";
import {parseServiceStart, serviceIdFromCommand} from "../../services/service-inquiry";
import {loadServiceLookup} from "../../services/professional-service-repository";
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
 const baseCmd=menuCommand(text)??command.split("@")[0].toLowerCase();
 const firstName=typeof m.from.first_name==="string" ? m.from.first_name.trim().slice(0,128) : "";
 const c=await getDb().connect(); let reply=""; let html=false; let keyboard:object|null={remove_keyboard:true}; let replyKind="reply";
 try {
 await c.query("BEGIN"); await c.query("SELECT pg_advisory_xact_lock($1::bigint)",[id]);
 const seen=await c.query("INSERT INTO telegram_processed_updates(id) VALUES($1) ON CONFLICT DO NOTHING RETURNING id",[updateId]);
 if(!seen.rowCount){await c.query("COMMIT");return;}
 const lookup=await loadServiceLookup(c);
 const serviceStart=baseCmd==="/start"?parseServiceStart(payload,lookup):null;
 let cmd=serviceStart?`/svc_${serviceStart.id}`:baseCmd==="/start" && /^(?:register|question)_\d{1,18}$/.test(payload??"")
  ? `/${payload}`
  : baseCmd;
 const u=await c.query("INSERT INTO telegram_bot_users(telegram_user_id,chat_id,locale,first_name) VALUES($1,$1,$2,$3) ON CONFLICT(telegram_user_id) DO UPDATE SET last_seen_at=NOW(),first_name=COALESCE(NULLIF(EXCLUDED.first_name,''),telegram_bot_users.first_name) RETURNING locale,first_name,broadcast_opt_in",[id,serviceStart?.locale??"uz",firstName]);
 const locale:BotLocale=u.rows[0].locale==="de"?"de":"uz";
 const de=locale==="de"; const t=(uz:string,german:string)=>de?german:uz;
 keyboard=mainKeyboard(locale);
 const homeButton={text:t("Asosiy menyu","Hauptmenü"),callback_data:"/menu"};
 const cancelButton={text:t("Bekor qiliş","Abbrechen"),callback_data:"/cancel"};
 const confirmKeyboard={inline_keyboard:[[{text:t("Tasdiqlaş","Bestätigen"),callback_data:"/confirm"},cancelButton]]};
 const website=`https://uzde.de/${locale}`;
 const phonePrompt=t("Telefon raqamingiz tadbir bilan boǵliq aloqa uçun kerak.\n\nTugmani bosib öz telefon raqamingizni yuboring yoki xalqaro formatda qölda kiriting.\n\nMasalan:\n+49 151 12345678\n+998 90 1234567","Deine Telefonnummer wird für die Kommunikation zur Veranstaltung benötigt.\n\nTeile deine eigene Telefonnummer über die Schaltfläche oder gib sie manuell im internationalen Format ein.\n\nBeispiele:\n+49 151 12345678\n+998 90 1234567");
 const phoneKeyboard=contactKeyboard(locale);
 let draft=(await c.query("SELECT *,xmin::text AS flow_version FROM uzde_talks_drafts WHERE telegram_user_id=$1",[id])).rows[0];
 const expired=await c.query("DELETE FROM telegram_bot_compositions WHERE telegram_user_id=$1 AND expires_at<=NOW()",[id]);
 let composition: (Composition & {flow_version:string})|undefined=(await c.query<Composition & {flow_version:string}>("SELECT kind,talk_id,service_id,xmin::text AS flow_version FROM telegram_bot_compositions WHERE telegram_user_id=$1",[id])).rows[0];
 let active=Boolean(draft||composition);
 const version=JSON.stringify([draft?.flow_version??null,composition?.flow_version??null]);
 const isCommand=cmd.startsWith("/");
 const resumeButton={text:t("Davom ettiriş","Fortsetzen"),callback_data:"/resume"};
 const consentPrompt=t('<b>Röyxatdan ötişni tasdiqlaş</b>\n\nMa’lumotlaringiz faqat uçraşuvni taşkil etiş va siz bilan boǵlaniş uçun işlatiladi.\n\n<a href="https://uzde.de/uz/privacy">Maxfiylik qoidalari</a>','<b>Anmeldung bestätigen</b>\n\nDeine Daten werden ausschließlich zur Organisation des Treffens und zur Kontaktaufnahme verwendet.\n\n<a href="https://uzde.de/de/privacy">Datenschutzerklärung</a>');
 const resumeFlow=()=>{
  if(composition){html=true;reply=inquiryPrompt(composition.kind,locale,lookup,composition.service_id);keyboard={inline_keyboard:[[cancelButton]]};}
  else if(draft?.step===0)reply=t("Ism va familiyangizni kiriting.","Vor- und Nachname eingeben.");
  else if(draft?.step===1){reply=phonePrompt;keyboard=phoneKeyboard;}
  else if(draft?.step===2)reply=t("Davlat va şaharingizni kiriting.\n\nMasalan: Germaniya, Hamburg.","Gib dein Land und deine Stadt ein.\n\nBeispiel: Deutschland, Hamburg.");
  else if(draft?.step===3){reply=consentPrompt;html=true;keyboard=confirmKeyboard;}
  else reply=t("Kerakli bölimni tanlang.","Wähle einen Bereich.");
 };
 const discardFlow=async()=>{
  await c.query("DELETE FROM uzde_talks_drafts WHERE telegram_user_id=$1",[id]);
  await c.query("DELETE FROM telegram_bot_compositions WHERE telegram_user_id=$1",[id]);
 };
 const adminReply=await handleAdminInbox(c,id,locale,cmd,text,Boolean(m.contact),active,lookup);
 const choice=parseSwitchCommand(cmd);
 let switched=false, restoreMenu=false;
 if(!adminReply && choice && active && validSwitch(id,version,choice) && (!choice.target.startsWith("/svc_") || serviceIdFromCommand(choice.target,lookup))){
  restoreMenu=draft?.step===1;
  await discardFlow();
  draft=undefined; composition=undefined; active=false;
  cmd=choice.target; switched=true;
 }
 if(adminReply){
  reply=adminReply.body;
  keyboard=adminReply.keyboard??null;
  if(adminReply.admin) replyKind="admin_action";
 } else if(choice&&!switched){
  reply=t("Bu tanlov eskirgan. Kerakli bölimni qayta tanlang.","Diese Auswahl ist abgelaufen. Wähle den Bereich erneut.");
  if(active)keyboard={inline_keyboard:[[resumeButton]]};
 } else if(cmd==="/resume"){
  resumeFlow();
 } else if(cmd==="/cancel"){
  await discardFlow();
  reply=t("Bekor qilindi. Kerakli bölimni tanlang.","Abgebrochen. Wähle einen Bereich.");
 } else if(active && isCommand && cmd!=="/unsubscribe" && !(cmd==="/confirm" && draft?.step===3 && !composition)){
  const target=switchTarget(cmd,payload,lookup);
  reply=t("Jarayon hali yakunlanmagan. Nima qilmoqçisiz?","Du hast einen laufenden Vorgang. Was möchtest du tun?");
  keyboard={inline_keyboard:[[resumeButton],[target?{text:t("Bekor qiliş va tanlangan bölimga ötiş","Abbrechen und zum gewählten Bereich wechseln"),callback_data:switchCallback(id,version,target)}:cancelButton]]};
 } else if(cmd==="/uz"||cmd==="/de"){await c.query("UPDATE telegram_bot_users SET locale=$2 WHERE telegram_user_id=$1",[id,cmd.slice(1)]);reply=cmd==="/uz"?"Özbek tili tanlandi.":"Deutsch ausgewählt.";keyboard=mainKeyboard(cmd==="/de"?"de":"uz");}

 else if(cmd==="/subscribe"||cmd==="/unsubscribe"){await c.query("UPDATE telegram_bot_users SET broadcast_opt_in=$2,broadcast_consent_at=CASE WHEN $2 THEN NOW() ELSE NULL END WHERE telegram_user_id=$1",[id,cmd==="/subscribe"]);reply=t("Sozlama saqlandi.","Einstellung gespeichert.");if(draft?.step===1)keyboard=phoneKeyboard;}
 else if(cmd==="/menu" || (cmd==="/start" && payload!=="talks" && !payload?.startsWith("svc_"))){
 const name=u.rows[0].first_name;
 reply=t(`Salom${name?", "+name:""}!\nUzDe. — Germaniyadagi vatandoşlar platformasi.\n\nKerakli bölimni tanlang.`,`Hallo${name?", "+name:""}!\nUzDe. — die Plattform für die usbekische Community in Deutschland.\n\nWähle einen Bereich.`);

 } else if(cmd==="/notifications"){
 reply=t(`Bildirişnomalar: ${u.rows[0].broadcast_opt_in?"yoqilgan":"öçirilgan"}\n\nPlatforma yangiliklariga obuna ixtiyoriy. Röyxatdan ötgan uçraşuvlaringiz uçun eslatmalar alohida yuboriladi.`,`Benachrichtigungen: ${u.rows[0].broadcast_opt_in?"aktiv":"inaktiv"}\n\nPlattform-Neuigkeiten sind freiwillig. Erinnerungen zu gebuchten Treffen werden separat gesendet.`);
 keyboard={inline_keyboard:[[{text:t("Obuna","Abonnieren"),callback_data:"/subscribe"},{text:t("Obunani bekor qiliş","Abbestellen"),callback_data:"/unsubscribe"}],[homeButton]]};
 } else if(cmd==="/settings"){
 reply=t(`Sozlamalar\nTil: Özbekça\nBildirişnomalar: ${u.rows[0].broadcast_opt_in?"yoqilgan":"öçirilgan"}`,`Einstellungen\nSprache: Deutsch\nBenachrichtigungen: ${u.rows[0].broadcast_opt_in?"aktiv":"inaktiv"}`);
 keyboard={inline_keyboard:[[{text:"Özbekça",callback_data:"/uz"},{text:"Deutsch",callback_data:"/de"}],[{text:t("Obuna","Abonnieren"),callback_data:"/subscribe"},{text:t("Obunani bekor qiliş","Abbestellen"),callback_data:"/unsubscribe"}],[homeButton]]};
 } else if(cmd==="/website"){
 reply=t("UzDe. platformasiga xuş kelibsiz!","Willkommen auf der UzDe. Plattform.");
 keyboard={inline_keyboard:[[{text:"uzde.de",url:website}],[homeButton]]};
 } else if(cmd==="/myregistrations"){
 const events=(await c.query(`SELECT t.id,t.title,t.starts_at,t.enabled AND t.starts_at>NOW() AS joinable
 FROM uzde_talks_participants p JOIN uzde_talks t ON t.id=p.talk_id WHERE p.telegram_user_id=$1
 ORDER BY (t.enabled AND t.starts_at>NOW()) DESC,t.starts_at DESC LIMIT 10`,[id])).rows;
 reply=events.length?t("Röyxatdan ötişlarim · Sönggi 10 ta","Meine Anmeldungen · Letzte 10")+"\n\n"+events.map((e,i)=>`${i+1}. ${String(e.title).slice(0,220)}\n${new Date(e.starts_at).toLocaleString("de-DE",{timeZone:"Europe/Berlin",dateStyle:"medium",timeStyle:"short"})} DE\n${e.joinable?t("✓ Röyxatdan ötgansiz","✓ Angemeldet"):t("Uçraşuv faol emas","Treffen nicht aktiv")}`).join("\n\n"):t("Hali uçraşuvga röyxatdan ötmagansiz.","Du bist noch für kein Treffen angemeldet.");
 keyboard={inline_keyboard:[...events.flatMap((e,i)=>e.joinable?[[{text:`${i+1}. ${t("Uçraşuv ma’lumotlari","Teilnahmeinformationen")}`,callback_data:`/register_${e.id}`}]]:[]),[{text:"UzDe. Talks",callback_data:"/talks"}],[homeButton]]};
 } else if(cmd==="/inquiries"){
 reply=await inquiryHistory(c,id,locale,lookup);
 } else if(cmd.startsWith("/svc_") || (cmd==="/start" && payload?.startsWith("svc_"))){
 const serviceId=serviceIdFromCommand(cmd,lookup);
 if(!serviceId){
  reply=t("Xizmat topilmadi. Saytdagi xizmatlar röyxatidan qayta tanlang.","Dienstleistung nicht gefunden. Bitte wähle sie erneut auf der Website.");
  keyboard={inline_keyboard:[[{text:t("Xizmatlar","Dienstleistungen"),url:`${website}/services`}],[homeButton]]};
 } else {
  await beginComposition(c,id,"contact",null,lookup,serviceId);
  html=true;
  reply=inquiryPrompt("contact",locale,lookup,serviceId);
  keyboard={inline_keyboard:[[cancelButton]]};
 }
 } else if(cmd==="/contact" || /^\/question_\d{1,18}$/.test(cmd)){
 const kind=cmd==="/contact"?"contact":"talk_question";
 const talkId=kind==="talk_question"?cmd.slice(10):null;
 const event=talkId?(await c.query("SELECT title FROM uzde_talks WHERE id=$1 AND enabled AND starts_at>NOW()",[talkId])).rows[0]:null;
 if(talkId&&!event)reply=t("Savol yuboriş yopilgan.","Die Fragerunde ist geschlossen.");
 else {
  await beginComposition(c,id,kind,talkId,lookup);
  html=true;
  reply=(event?`UzDe. Talks · ${escapeHtml(String(event.title).slice(0,350))}\n\n`:"")+inquiryPrompt(kind,locale,lookup);
  keyboard={inline_keyboard:[[cancelButton]]};
 }
 } else if(composition && !isCommand){
 const result=await saveInquiry(c,id,composition,m.contact?"":text,lookup);
 if(result==="saved"){
  const contact=composition.kind==="contact";
  reply=contact?t("Murojaatingiz qabul qilindi. Telegram orqali javob beramiz.","Deine Anfrage ist eingegangen. Wir antworten über Telegram."):t("Savolingiz qabul qilindi. Rahmat!","Deine Frage ist eingegangen. Vielen Dank!");
  keyboard=composition.service_id
    ? {inline_keyboard:[[{text:t("Murojaatlarim","Meine Anfragen"),callback_data:"/inquiries"}],[{text:t("Xizmatlar","Dienstleistungen"),url:`${website}/services`}]]}
    : {inline_keyboard:[[{text:contact?t("UzDe. veb-sayti","UzDe. Website"):t("Germaniya qöllanmasi","Ratgeber für Deutschland"),url:contact?website:`${website}/guide`}]]};
 }
 else if(result==="closed")reply=t("Uçraşuv uçun savol yuboriş yopilgan.","Die Fragerunde für dieses Treffen ist geschlossen.");
 else if(result==="limited"){reply=t("Bir soatda juda köp xabar yuborildi. Keyinroq urinib köring yoki /cancel orqali bekor qiling.","Zu viele Nachrichten innerhalb einer Stunde. Versuche es später erneut oder brich mit /cancel ab.");keyboard={inline_keyboard:[[cancelButton]]};}
 else {reply=t("Iltimos, savol yoki murojaatingizni bitta matnli xabarda, 3000 belgidan oşirmasdan yozing.","Bitte sende deine Frage oder Anfrage in einer Textnachricht mit höchstens 3000 Zeichen.");keyboard={inline_keyboard:[[cancelButton]]};}
 } else if(expired.rowCount && !active && !isCommand){
 reply=t("Savol yoki murojaat yuboriş vaqti tugadi. Kerakli bölimni qayta tanlang.","Die Zeit zum Absenden ist abgelaufen. Bitte wähle den Bereich erneut.");
 } else if(cmd==="/events"){
 reply=t("Tadbirlar\nUzDe. Talks va boşqa tadbirlarni UzDe. orqali köring.","Veranstaltungen\nEntdecke UzDe. Talks und weitere Veranstaltungen.");
 keyboard={inline_keyboard:[[{text:"UzDe. Talks",callback_data:"/talks"}],[{text:t("Barça tadbirlar","Alle Veranstaltungen"),url:`https://uzde.de/${de?"de":"uz"}/events`}]]};
 } else if(cmd==="/talks"||cmd==="/start"){
 const events=(await c.query("SELECT t.id,t.title,t.description,t.starts_at,EXISTS(SELECT 1 FROM uzde_talks_participants p WHERE p.talk_id=t.id AND p.telegram_user_id=$1) AS registered FROM uzde_talks t WHERE t.enabled AND t.starts_at>NOW() ORDER BY t.starts_at,t.id LIMIT 5",[id])).rows;
 html=true;
 reply=events.length?`<b>${t("UzDe. Talks · Navbatdagi uçraşuvlar","UzDe. Talks · Kommende Treffen")}</b>\n\n`+events.map((e,i)=>`<b>${i+1}. ${escapeHtml(String(e.title).slice(0,250))}</b>\n\n${e.description?.trim()?escapeHtml(e.description.trim().slice(0,280))+"\n\n":""}${new Date(e.starts_at).toLocaleString("de-DE",{timeZone:"Europe/Berlin",dateStyle:"medium",timeStyle:"short"})} DE\n${new Date(e.starts_at).toLocaleString("de-DE",{timeZone:"Asia/Tashkent",dateStyle:"medium",timeStyle:"short"})} UZ\n\n${e.registered?t("✓ Röyxatdan ötgansiz","✓ Bereits angemeldet"):t("Röyxatdan ötiş oçiq","Anmeldung offen")}`).join("\n\n━━━━━━━━━━━━━━━━━━\n\n"):t("Hozirça rejalaştirilgan uçraşuv yöq.","Derzeit sind keine Treffen geplant.");
 keyboard={inline_keyboard:[...events.flatMap((e,i)=>[[{text:(events.length>1?`${i+1}. `:"")+(e.registered?t("Uçraşuv ma’lumotlari","Teilnahmeinformationen"):t("Röyxatdan ötiş","Anmelden")),callback_data:`/register_${e.id}`},{text:(events.length>1?`${i+1}. `:"")+t("Savol yuboriş","Frage senden"),callback_data:`/question_${e.id}`}]]),[{text:t("Saytda batafsil","Details auf der Website"),url:`${website}/events`}],[homeButton]]};
 } else if(/^\/register_\d{1,18}$/.test(cmd)){
 const eventId=cmd.slice(10); const e=(await c.query("SELECT * FROM uzde_talks WHERE id=$1 AND enabled AND starts_at>NOW()",[eventId])).rows[0];
 if(!e)reply=t("Tadbir yopilgan.","Anmeldung geschlossen.");else {const r=await c.query("SELECT 1 FROM uzde_talks_participants WHERE talk_id=$1 AND telegram_user_id=$2",[eventId,id]);if(r.rowCount){html=true; ({body:reply,keyboard}=talksMessage(e,de,u.rows[0].first_name,"existing"));}else {await c.query("INSERT INTO uzde_talks_drafts(telegram_user_id,talk_id) VALUES($1,$2) ON CONFLICT(telegram_user_id) DO UPDATE SET talk_id=$2,step=0,full_name=NULL,phone=NULL,location=NULL",[id,eventId]);reply=t("Ism va familiyangizni kiriting.","Vor- und Nachname eingeben.");}}
 } else if(cmd==="/app"){reply=t("UzDe. ilovasini oçing.","Öffne die UzDe. App.");keyboard={inline_keyboard:[[{text:"UzDe.",url:"https://t.me/UzDeAppBot/app"}]]};}
 else if(draft && !cmd.startsWith("/")){
 if(draft.step===0){if(text.length<3||text.length>120||!text.includes(" "))reply=t("Ism va familiyangizni kiriting.","Vor- und Nachname eingeben.");else {await c.query("UPDATE uzde_talks_drafts SET full_name=$2,step=1 WHERE telegram_user_id=$1",[id,text]);reply=phonePrompt;keyboard=phoneKeyboard;}}
 else if(draft.step===1){const phone=m.contact?(m.contact.user_id===id&&typeof m.contact.phone_number==="string"?normalizePhone(m.contact.phone_number,true):null):normalizePhone(text,false);if(!phone){reply=t("Telefon raqami notöǵri formatda kiritildi.\n\n","Die Telefonnummer hat ein ungültiges Format.\n\n")+phonePrompt;keyboard=phoneKeyboard;}else {await c.query("UPDATE uzde_talks_drafts SET phone=$2,step=2 WHERE telegram_user_id=$1",[id,phone]);reply=t("Davlat va şaharingizni kiriting.\n\nMasalan: Germaniya, Hamburg.","Gib dein Land und deine Stadt ein.\n\nBeispiel: Deutschland, Hamburg.");}}
 else if(draft.step===2){if(text.length<3||text.length>160)reply=t("Davlat va şaharingizni kiriting.\n\nMasalan: Germaniya, Hamburg.","Gib dein Land und deine Stadt ein.\n\nBeispiel: Deutschland, Hamburg.");else {await c.query("UPDATE uzde_talks_drafts SET location=$2,step=3 WHERE telegram_user_id=$1",[id,text]);html=true;reply=consentPrompt;}}
 else if(draft.step===3){reply=t("Röyxatdan ötişni tasdiqlang yoki bekor qiling.","Bestätige die Anmeldung oder brich sie ab.");keyboard=confirmKeyboard;}
 } else if(cmd==="/confirm"&&draft?.step===3){const e=(await c.query("SELECT * FROM uzde_talks WHERE id=$1 AND enabled AND starts_at>NOW() FOR UPDATE",[draft.talk_id])).rows[0];if(!e)reply=t("Tadbir yopilgan.","Anmeldung geschlossen.");else {await c.query("INSERT INTO uzde_talks_participants(talk_id,telegram_user_id,full_name,phone,location) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING",[draft.talk_id,id,draft.full_name,draft.phone,draft.location]);html=true; ({body:reply,keyboard}=talksMessage(e,de,u.rows[0].first_name,"registered"));}await c.query("DELETE FROM uzde_talks_drafts WHERE telegram_user_id=$1",[id]);}
 else reply=t("Yordam\n/start — Asosiy menyu\n/app — UzDe. ilovasi\n/talks — UzDe. Talks\n/events — Tadbirlar\n/settings — Sozlamalar\n/contact — Biz bilan boǵlaşiş\n/inquiries — Murojaatlarim\n/myregistrations — Röyxatdan ötişlarim\n/website — Veb-sayt\n/cancel — Joriy jarayonni bekor qiliş\n/subscribe — Bildirişnomalarga obuna\n/unsubscribe — Obunani bekor qiliş","Hilfe\n/start — Hauptmenü\n/app — UzDe. App\n/talks — UzDe. Talks\n/events — Veranstaltungen\n/settings — Einstellungen\n/contact — Kontakt\n/inquiries — Meine Anfragen\n/myregistrations — Meine Anmeldungen\n/website — Website\n/cancel — Laufenden Vorgang abbrechen\n/subscribe — Benachrichtigungen abonnieren\n/unsubscribe — Abo beenden");
 if(!adminReply && !composition && draft?.step===2 && !cmd.startsWith("/") && !m.contact && text.length>=3 && text.length<=160) keyboard=confirmKeyboard;
 if(!adminReply && ((cmd==="/confirm"&&!composition&&draft?.step===3) || (/^\/register_\d{1,18}$/.test(cmd)&&!active))){
  if(keyboard && "inline_keyboard" in keyboard){
   const rows=(keyboard as {inline_keyboard: object[][]}).inline_keyboard;
   const talkId=cmd==="/confirm"?String(draft.talk_id):cmd.slice(10);
   keyboard={inline_keyboard:[...rows,[{text:t("Savol yuboriş","Frage senden"),callback_data:`/question_${talkId}`}],[homeButton]]};
  }
 }
 if(restoreMenu && keyboard && "inline_keyboard" in keyboard){
  await c.query("INSERT INTO telegram_bot_outbox(chat_id,body,keyboard,dedupe_key,parse_mode,kind) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING",[id,t("Joriy jarayon bekor qilindi.","Der laufende Vorgang wurde abgebrochen."),JSON.stringify(mainKeyboard(locale)),`update:${updateId}:menu`,null,"reply"]);
 }
 if(reply) await c.query("INSERT INTO telegram_bot_outbox(chat_id,body,keyboard,dedupe_key,parse_mode,kind) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING",[id,reply,keyboard?JSON.stringify(keyboard):null,`update:${updateId}`,html?"HTML":null,replyKind]);
 await c.query("COMMIT");
 }catch(e){await c.query("ROLLBACK");throw e;}finally{c.release();}
 await drainBotOutbox(5);
}
