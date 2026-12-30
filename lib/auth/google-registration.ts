import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { encode, decode } from "next-auth/jwt";

import { PRIVACY_VERSION } from "./google-auth-intent";
import { resolveGoogleAuthUser } from "./google-auth-repository";
import type { UserPreferredLocale } from "@/types/user";

const COOKIE = process.env.NODE_ENV === "production"
  ? "__Host-uzde_google_registration"
  : "uzde_google_registration";
const SALT = "uzde-google-registration-v1";
const TTL_SECONDS = 5 * 60;

type VerifiedIdentity = Readonly<{
  providerAccountId: string;
  email: string;
  displayName: string | null;
  locale: UserPreferredLocale;
}>;

export type PendingGoogleRegistration = Readonly<VerifiedIdentity & {
  registrationId: string;
}>;

function getSecret() {
  return process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;
}

// This must only be called after Auth.js/Google has verified the identity,
// and only when the repository has determined that the account is new.
export async function beginGoogleRegistration(identity: VerifiedIdentity): Promise<boolean> {
  const secret = getSecret();
  if (!secret) return false;

  const pending: PendingGoogleRegistration = {
    registrationId: randomUUID(),
    providerAccountId: identity.providerAccountId,
    email: identity.email.trim().toLowerCase(),
    displayName: identity.displayName?.trim().slice(0, 80) || null,
    locale: identity.locale,
  };
  if (!pending.providerAccountId || pending.providerAccountId.length > 255 ||
      !pending.email || pending.email.length > 320) return false;

  // Separate encryption salt and purpose: this ticket cannot be used as a
  // session JWT. The browser never receives an unsigned identity payload.
  const ticket = await encode({
    secret,
    salt: SALT,
    maxAge: TTL_SECONDS,
    token: { ...pending, purpose: SALT, privacyVersion: PRIVACY_VERSION },
  });
  (await cookies()).set(COOKIE, ticket, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: TTL_SECONDS,
  });
  return true;
}

export async function getPendingGoogleRegistration(): Promise<PendingGoogleRegistration | null> {
  const secret = getSecret();
  const ticket = (await cookies()).get(COOKIE)?.value;
  if (!secret || !ticket || ticket.length > 4096) return null;
  try {
    const value = await decode({ secret, salt: SALT, token: ticket });
    if (!value || value.purpose !== SALT || value.privacyVersion !== PRIVACY_VERSION ||
        typeof value.exp !== "number" || value.exp <= Math.floor(Date.now() / 1000) ||
        typeof value.registrationId !== "string" ||
        typeof value.providerAccountId !== "string" || !value.providerAccountId || value.providerAccountId.length > 255 ||
        typeof value.email !== "string" || !value.email || value.email.length > 320 ||
        (value.displayName !== null && typeof value.displayName !== "string") ||
        (value.locale !== "uz" && value.locale !== "de")) return null;

    return {
      registrationId: value.registrationId,
      providerAccountId: value.providerAccountId,
      email: value.email,
      displayName: value.displayName,
      locale: value.locale,
    };
  } catch {
    return null;
  }
}

export async function clearPendingGoogleRegistration() {
  (await cookies()).delete(COOKIE);
}

// Only the encrypted, short-lived ticket supplies the Google identity.
// A matching registration ID binds consent to the displayed Google account.
export async function confirmPendingGoogleRegistration(registrationId: unknown, privacyAccepted: unknown) {
  if (typeof registrationId !== "string" || privacyAccepted !== "on") return null;
  const pending = await getPendingGoogleRegistration();
  if (!pending || registrationId !== pending.registrationId) return null;

  await clearPendingGoogleRegistration();
  const result = await resolveGoogleAuthUser({
    providerAccountId: pending.providerAccountId,
    email: pending.email,
    displayName: pending.displayName,
    preferredLocale: pending.locale,
    allowRegistration: true,
    privacyAccepted: true,
    privacyVersion: PRIVACY_VERSION,
    registrationOnly: true,
  });

  // Even if a ticket is replayed concurrently, it must never log into an
  // already-existing account. Unique DB constraints enforce one creation.
  return result.ok && result.created ? result.user : null;
}
