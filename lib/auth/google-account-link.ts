import { compare } from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import { getDb } from "@/lib/db";

export async function googleLinkStatus(userId: string) {
  const result = await getDb().query<{ linked: boolean; has_password: boolean }>(
    `SELECT password_hash IS NOT NULL AS has_password, EXISTS (
      SELECT 1 FROM public_user_oauth_accounts WHERE user_id = public_users.id AND provider = 'google'
    ) AS linked FROM public_users WHERE id = $1 AND account_status = 'active'`, [userId]);
  return result.rows[0] ?? null;
}

export async function linkGoogleAccount(userId: string, password: string, credential: string, nonce: string) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId || !password || password.length > 1024 || credential.length > 8192) { console.warn("[GoogleLink] Invalid input"); return false; }
  const ticket = await new OAuth2Client(clientId).verifyIdToken({ idToken: credential, audience: clientId });
  const identity = ticket.getPayload();
  if (!identity?.sub || !identity.email || identity.email_verified !== true) { console.warn("[GoogleLink] Invalid identity"); return false; }
  if (identity.nonce !== nonce) { console.warn("[GoogleLink] Nonce mismatch"); return false; }

  const client = await getDb().connect();
  try {
    await client.query("BEGIN");
    const result = await client.query<{ email: string; password_hash: string }>(
      `SELECT email, password_hash FROM public_users WHERE id = $1 AND account_status = 'active'
       AND email_verified_at IS NOT NULL AND password_hash IS NOT NULL FOR UPDATE`, [userId]);
    const row = result.rows[0];
    if (!row || row.email.toLowerCase() !== identity.email.trim().toLowerCase() || !(await compare(password, row.password_hash))) {
      console.warn("[GoogleLink] Account check failed:", !row ? "inactive_or_unverified" : row.email.toLowerCase() !== identity.email.trim().toLowerCase() ? "email_mismatch" : "password_mismatch");
      await client.query("ROLLBACK"); return false;
    }
    const admin = await client.query(`SELECT 1 FROM admin_users WHERE LOWER(email) = $1`, [row.email.toLowerCase()]);
    if (admin.rowCount) { console.warn("[GoogleLink] Admin conflict"); await client.query("ROLLBACK"); return false; }
    const inserted = await client.query(`INSERT INTO public_user_oauth_accounts (user_id, provider, provider_account_id)
      VALUES ($1, 'google', $2) ON CONFLICT DO NOTHING`, [userId, identity.sub]);
    await client.query("COMMIT");

    return inserted.rowCount === 1;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined); throw error;
  } finally { client.release(); }
}
