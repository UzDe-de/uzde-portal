export type BotLocale = "uz" | "de";
export type BotMessage = { chat: {id:number;type:"private"}; from:{id:number;language_code?:string;first_name?:string}; text?:string; contact?:{user_id?:number;phone_number?:string} };
export function parseBotMessage(update:unknown):BotMessage|null {
 if (!update || typeof update!=="object") return null;
 const u=update as {message?:BotMessage;callback_query?:{from:BotMessage["from"];message?:{chat:BotMessage["chat"]};data?:string}};
 const q=u.callback_query;
 const m=u.message ?? (q?.message && typeof q.data==="string" && /^\/(talks|events|settings|help|notifications|uz|de|subscribe|unsubscribe|confirm|cancel|register_\d{1,18})$/.test(q.data) ? {chat:q.message.chat,from:q.from,text:q.data}:undefined);
 if (!m || m.chat?.type!=="private" || !Number.isSafeInteger(m.chat.id) || m.from?.id!==m.chat.id || m.chat.id<=0) return null;
 return typeof m.text==="string" || ("contact" in m && m.contact) ? m : null;
}
