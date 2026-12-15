import { verifyInitData } from "@/lib/telegram/bot/init-data";
import { getDb } from "@/lib/db";
export async function POST(request: Request) {
 const body = await request.json().catch(() => null);
 const id = typeof body?.initData === "string" ? verifyInitData(body.initData) : null;
 if (!id) return Response.json({ error: "unauthorized" }, { status: 401 });
 const user = JSON.parse(new URLSearchParams(body.initData).get("user") || "{}");
 const result = await getDb().query(`SELECT t.id::text, t.title, t.description, t.starts_at, t.duration_minutes,
 p.telegram_user_id IS NOT NULL AS registered,
 CASE WHEN p.telegram_user_id IS NOT NULL THEN t.meeting_url END AS meeting_url
 FROM uzde_talks t LEFT JOIN uzde_talks_participants p ON p.talk_id=t.id AND p.telegram_user_id=$1
 WHERE t.starts_at + t.duration_minutes * interval '1 minute' > NOW() AND (t.enabled OR p.telegram_user_id IS NOT NULL)
 ORDER BY t.starts_at LIMIT 20`, [id]);
 return Response.json({ firstName: typeof user.first_name === "string" ? user.first_name.slice(0,128) : "", events: result.rows }, { headers: { "Cache-Control": "no-store" } });
}
