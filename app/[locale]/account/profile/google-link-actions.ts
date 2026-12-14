"use server";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { getCurrentPublicUser } from "@/lib/auth/user";
import { googleLinkStatus, linkGoogleAccount } from "@/lib/auth/google-account-link";
const COOKIE = "uzde_google_link_nonce";
export async function beginGoogleLink() {
  const context = await getCurrentPublicUser();
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!context || context.user.status !== "active" || !clientId) { console.warn("[GoogleLink] Begin rejected: session or configuration"); return null; }
  const status = await googleLinkStatus(context.user.id);
  if (!status?.has_password || status.linked) { console.warn("[GoogleLink] Begin rejected:", status?.linked ? "already_linked" : "no_password"); return null; }
  const nonce = randomBytes(32).toString("base64url");
  (await cookies()).set(COOKIE, JSON.stringify({ userId: context.user.id, nonce }), { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 300 });

  return { clientId, nonce };
}
export async function completeGoogleLink(password: string, credential: string) {
  const context = await getCurrentPublicUser();
  const store = await cookies();
  const raw = store.get(COOKIE)?.value;
  store.delete(COOKIE);
  if (!context || context.user.status !== "active" || !raw || typeof password !== "string" || typeof credential !== "string") { console.warn("[GoogleLink] Complete rejected:", !raw ? "missing_cookie" : "session_or_input"); return false; }
  try {
    const intent = JSON.parse(raw) as { userId: string; nonce: string };
    if (intent.userId !== context.user.id || typeof intent.nonce !== "string") { console.warn("[GoogleLink] Intent mismatch"); return false; }
    return await linkGoogleAccount(context.user.id, password, credential, intent.nonce);
  } catch (error) { console.warn("[GoogleLink] Verification or database exception:", error instanceof Error ? error.name : "unknown"); return false; }
}
