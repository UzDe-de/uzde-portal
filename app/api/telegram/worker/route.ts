import {timingSafeEqual} from "node:crypto";
import {getDb} from "@/lib/db";
import {talksMessage} from "@/lib/telegram/bot/talks-message";
import {drainBotOutbox} from "@/lib/telegram/bot/outbox";
export const runtime="nodejs";
export async function POST(request:Request){
 const secret=process.env.TELEGRAM_WORKER_SECRET;
 if(!secret)return new Response(null,{status:503});
 const a=Buffer.from(request.headers.get("authorization")??""),b=Buffer.from(`Bearer ${secret}`);
 if(a.length!==b.length||!timingSafeEqual(a,b))return new Response(null,{status:403});
 const db=getDb();
 const due=await db.query(`SELECT t.*,u.chat_id,u.locale,u.first_name,
 'reminder:'||t.id||':'||u.telegram_user_id||':'||v.minutes||':'||extract(epoch from t.starts_at) AS dedupe_key
 FROM uzde_talks t JOIN uzde_talks_participants p ON p.talk_id=t.id JOIN telegram_bot_users u ON u.telegram_user_id=p.telegram_user_id CROSS JOIN (VALUES(1440),(60),(10)) v(minutes)
 WHERE t.enabled AND t.starts_at>NOW() AND t.starts_at-NOW()<=v.minutes*interval '1 minute' AND (v.minutes=10 OR t.starts_at-NOW()>CASE WHEN v.minutes=1440 THEN 60 ELSE 10 END*interval '1 minute')
 AND NOT EXISTS (SELECT 1 FROM telegram_bot_outbox o WHERE o.dedupe_key='reminder:'||t.id||':'||u.telegram_user_id||':'||v.minutes||':'||extract(epoch from t.starts_at)) LIMIT 200`);
 for(const row of due.rows){
  const message=talksMessage(row,row.locale==="de",row.first_name,"reminder");
  await db.query("INSERT INTO telegram_bot_outbox(chat_id,body,keyboard,dedupe_key,kind,talk_id,parse_mode) VALUES($1,$2,$3,$4,'reminder',$5,'HTML') ON CONFLICT DO NOTHING",[row.chat_id,message.body,JSON.stringify(message.keyboard),row.dedupe_key,row.id]);
 }
 await drainBotOutbox(20);return Response.json({ok:true});
}
