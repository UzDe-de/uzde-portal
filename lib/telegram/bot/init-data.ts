import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
export function verifyInitData(raw: string): number | null {
 const token = process.env.TELEGRAM_BOT_TOKEN;
 if (!token || raw.length > 16384) return null;
 const p = new URLSearchParams(raw);
 if (new Set(p.keys()).size !== [...p.keys()].length) return null;
 const hash = p.get("hash");
 if (!hash || !/^[a-f0-9]{64}$/.test(hash)) return null;
 p.delete("hash"); p.sort();
 const key = createHmac("sha256", "WebAppData").update(token).digest();
 const expected = createHmac("sha256", key).update([...p].map(([k,v])=>`${k}=${v}`).join("\n")).digest();
 if (!timingSafeEqual(expected, Buffer.from(hash,"hex"))) return null;
 const age = Date.now()/1000 - Number(p.get("auth_date"));
 if (!Number.isFinite(age) || age < -30 || age > 300) return null;
 try { const u = JSON.parse(p.get("user") || "null"); return Number.isSafeInteger(u?.id) && u.id > 0 ? u.id : null; } catch { return null; }
}
