import { cookies } from "next/headers";
import { OAuth2Client } from "google-auth-library";
import { CredentialsSignin } from "next-auth";
import { beginGoogleRegistration } from "./google-registration";
import { resolveGoogleAuthUser } from "./google-auth-repository";
import { PRIVACY_VERSION } from "./google-auth-intent";

class GoogleRegistrationRequired extends CredentialsSignin {
  code = "google_registration_required";
}

export const ONE_TAP_COOKIE = "uzde_one_tap_nonce";
export async function verifyOneTap(credential: unknown, locale: unknown) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId || typeof credential !== "string" || credential.length > 8192) return null;
  const store = await cookies();
  const nonce = store.get(ONE_TAP_COOKIE)?.value;
  if (!nonce) { console.warn("[OneTap] Missing nonce cookie"); return null; }
  store.delete(ONE_TAP_COOKIE);
  let payload;
  try {
    const ticket = await new OAuth2Client(clientId).verifyIdToken({ idToken: credential, audience: clientId });
    payload = ticket.getPayload();
  } catch { console.warn("[OneTap] Token verification failed"); return null; }
  if (!payload?.sub || !payload.email || payload.email_verified !== true) {
    console.warn("[OneTap] Invalid Google identity");
    return null;
  }
  if (payload.nonce !== nonce) {
    console.warn("[OneTap] Nonce mismatch");
    return null;
  }
  const result = await resolveGoogleAuthUser({ providerAccountId: payload.sub, email: payload.email, displayName: payload.name ?? null, preferredLocale: locale === "de" ? "de" : "uz", allowRegistration: false, privacyAccepted: false, privacyVersion: PRIVACY_VERSION });
  if (!result.ok) {
    if (result.reason === "registration_required" && await beginGoogleRegistration({
      providerAccountId: payload.sub,
      email: payload.email,
      displayName: payload.name ?? null,
      locale: locale === "de" ? "de" : "uz",
    })) {
      throw new GoogleRegistrationRequired();
    }
    console.warn("[OneTap] Account rejected:", result.reason);
    return null;
  }

  return result.user;
}
