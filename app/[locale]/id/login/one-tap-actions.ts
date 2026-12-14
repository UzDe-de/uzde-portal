"use server";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { AuthError } from "next-auth";
import { auth, signIn } from "@/auth";
import { ONE_TAP_COOKIE } from "@/lib/auth/google-one-tap";

export async function beginOneTap() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId || (await auth())?.user) return null;
  const nonce = randomBytes(32).toString("base64url");
  (await cookies()).set(ONE_TAP_COOKIE, nonce, { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 300 });
  return { clientId, nonce };
}
export async function completeOneTap(credential: string, locale: "uz" | "de") {
  if ((await auth())?.user) return false;
  try {
    await signIn("google-one-tap", { credential, locale, redirect: false, redirectTo: `/${locale === "de" ? "de" : "uz"}/account` });
    return true;
  } catch (error) {
    if (error instanceof AuthError) {
      console.warn("[OneTap] Auth.js error:", error.type);
      return false;
    }
    throw error;
  }
}
