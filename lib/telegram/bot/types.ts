import { parseSwitchCommand } from "./flow-navigation";
export type BotLocale = "uz" | "de";
export type BotMessage = { chat: {id:number;type:"private"}; from:{id:number;language_code?:string;first_name?:string}; text?:string; contact?:{user_id?:number;phone_number?:string} };
export function parseBotMessage(update:unknown):BotMessage|null {
 if (!update || typeof update!=="object") return null;
 const u=update as {message?:BotMessage;callback_query?:{from:BotMessage["from"];message?:{chat:BotMessage["chat"]};data?:string}};
 const q=u.callback_query;
 const m=u.message ?? (q?.message && typeof q.data==="string" && (/^\/(resume|menu|talks|events|settings|help|notifications|myregistrations|contact|inquiries|website|uz|de|subscribe|unsubscribe|confirm|cancel|(?:question|register)_\d{1,18}|admin_inbox|admin_(?:open|reply|review)_\d{1,18}|admin_(?:send|cancel|edit)_[a-f0-9]{24})$/.test(q.data) || parseSwitchCommand(q.data)) ? {chat:q.message.chat,from:q.from,text:q.data}:undefined);
 if (!m || m.chat?.type!=="private" || !Number.isSafeInteger(m.chat.id) || m.from?.id!==m.chat.id || m.chat.id<=0) return null;
 return typeof m.text==="string" || ("contact" in m && m.contact) ? m : null;
}
