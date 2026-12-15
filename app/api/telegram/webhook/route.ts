import { timingSafeEqual } from "node:crypto";
import { handleBotMessage } from "@/lib/telegram/bot/handler";
import { parseBotMessage } from "@/lib/telegram/bot/types";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<Response> {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret) return new Response(null, { status: 503 });
  const actual = Buffer.from(request.headers.get("x-telegram-bot-api-secret-token") ?? "");
  const expected = Buffer.from(secret);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return new Response(null, { status: 403 });
  }
  let update: unknown;
  try { update = await request.json(); } catch { return new Response(null, { status: 400 }); }
  const message = parseBotMessage(update);
  if (!message) return Response.json({ ok: true });
  try {
    const id = (update as {update_id?:number}).update_id;
    if (typeof id !== "number" || !Number.isSafeInteger(id)) return new Response(null,{status:400});
    await handleBotMessage(message,id);
    const callback=(update as {callback_query?:{id?:string}}).callback_query?.id;
    if(typeof callback==="string") await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/answerCallbackQuery`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({callback_query_id:callback}),signal:AbortSignal.timeout(3000)}).catch(()=>undefined);
    return Response.json({ ok: true });
  } catch {
    console.error("Telegram webhook processing failed");
    return new Response(null, { status: 503 });
  }
}
