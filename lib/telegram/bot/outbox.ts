import "server-only";
import {getDb} from "@/lib/db";
import {isTelegramAdmin} from "./admin-access";
import {sendBotMessage, TelegramDeliveryError} from "./client";

export async function drainBotOutbox(limit=20){
 const db=getDb();
 for(let i=0;i<limit;i++){
  const job=(await db.query(`UPDATE telegram_bot_outbox SET lease_until=NOW()+interval '60 seconds',attempts=attempts+1 WHERE id=(SELECT id FROM telegram_bot_outbox WHERE sent_at IS NULL AND failed_at IS NULL AND available_at<=NOW() AND (lease_until IS NULL OR lease_until<NOW()) ORDER BY available_at,id FOR UPDATE SKIP LOCKED LIMIT 1) RETURNING *`)).rows[0];
  if(!job)break;
  const claim=[job.id,job.attempts];
  try {
   const adminOnly=job.kind==="admin_inquiry" || job.kind==="admin_action";
   if(adminOnly && !isTelegramAdmin(job.chat_id)){
    await db.query("UPDATE telegram_bot_outbox SET failed_at=NOW(),lease_until=NULL,last_error='admin access revoked' WHERE id=$1 AND attempts=$2",claim);
    continue;
   }
   const eligible=job.kind==='broadcast' ? await db.query("SELECT 1 FROM telegram_bot_users WHERE chat_id=$1 AND broadcast_opt_in",[job.chat_id]) : job.kind==='reminder' ? await db.query(`SELECT 1 FROM uzde_talks t
    JOIN uzde_talks_participants p ON p.talk_id=t.id
    JOIN telegram_bot_users u ON u.telegram_user_id=p.telegram_user_id
    CROSS JOIN (VALUES (1440),(60),(10)) v(minutes)
    WHERE t.id=$1 AND t.enabled AND u.chat_id=$3
      AND t.starts_at>NOW()
      AND t.starts_at-NOW()<=v.minutes*interval '1 minute'
      AND (v.minutes=10 OR t.starts_at-NOW()>CASE WHEN v.minutes=1440 THEN 60 ELSE 10 END*interval '1 minute')
      AND $2='reminder:'||t.id||':'||u.telegram_user_id||':'||v.minutes||':'||extract(epoch from t.starts_at)`,[job.talk_id,job.dedupe_key,job.chat_id]) : null;
   if(eligible && !eligible.rowCount){await db.query("UPDATE telegram_bot_outbox SET failed_at=NOW(),lease_until=NULL,last_error='no longer eligible' WHERE id=$1 AND attempts=$2",claim);continue;}
   await sendBotMessage(Number(job.chat_id),job.body,job.keyboard??undefined,job.parse_mode==="HTML"?"HTML":undefined,adminOnly);
   await db.query("UPDATE telegram_bot_outbox SET sent_at=NOW(),lease_until=NULL WHERE id=$1 AND attempts=$2",claim);
  }catch(error){
   const status=error instanceof TelegramDeliveryError ? error.status : 0;
   const retry=error instanceof TelegramDeliveryError ? error.retryAfter : undefined;
   const delay=status===429 ? Math.max(1,Number.isFinite(retry)?Math.ceil(retry!):60) : Math.min(900,30*2**Math.min(job.attempts,5));
   await db.query("UPDATE telegram_bot_outbox SET lease_until=NULL,available_at=NOW()+$3*interval '1 second',failed_at=CASE WHEN $4 OR (attempts>=5 AND NOT $5) THEN NOW() ELSE NULL END,last_error=$6 WHERE id=$1 AND attempts=$2",[...claim,delay,[400,403,404].includes(status),status===429,`delivery failed (${status})`]);
   if(status===429)break;
  }
 }
}
