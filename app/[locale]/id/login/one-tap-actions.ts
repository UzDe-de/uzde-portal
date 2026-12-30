"use server";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { AuthError, CredentialsSignin } from "next-auth";
import { auth, signIn } from "@/auth";
import { ONE_TAP_COOKIE } from "@/lib/auth/google-one-tap";
import { clearPendingGoogleRegistration, getPendingGoogleRegistration } from "@/lib/auth/google-registration";

export async function beginOneTap() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId || (await auth())?.user) return null;
  const nonce = randomBytes(32).toString("base64url");
  (await cookies()).set(ONE_TAP_COOKIE, nonce, { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 300 });
  return { clientId, nonce };
}
export async function completeOneTap(credential: string, locale: "uz" | "de"): Promise<"signed_in" | "confirm_registration" | "failed"> {
  if ((await auth())?.user) return "failed";
  await clearPendingGoogleRegistration();
  try {
    await signIn("google-one-tap", { credential, locale, redirect: false, redirectTo: `/${locale === "de" ? "de" : "uz"}/account` });
    return "signed_in";
  } catch (error) {
    if (error instanceof CredentialsSignin && error.code === "google_registration_required" && await getPendingGoogleRegistration()) return "confirm_registration";
    if (error instanceof AuthError) {
      console.warn("[OneTap] Auth.js error:", error.type);
      return "failed";
    }
    throw error;
  }
}
