"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";

import { auth, signIn } from "@/auth";
import { clearPendingGoogleRegistration, getPendingGoogleRegistration } from "@/lib/auth/google-registration";

export async function confirmGoogleRegistrationAction(formData: FormData) {
  const submittedLocale = formData.get("locale") === "de" ? "de" : "uz";
  const session = await auth();
  if (session?.user) {
    redirect(`/${submittedLocale}/${session.user.role === "admin" ? "admin" : "account"}`);
  }

  const pending = await getPendingGoogleRegistration();
  if (!pending || formData.get("registrationId") !== pending.registrationId) {
    redirect(`/${submittedLocale}/id/login?oauthError=registration_expired`);
  }
  const { locale, registrationId } = pending;
  if (formData.get("privacyAccepted") !== "on") {
    redirect(`/${locale}/id/google/confirm?privacyError=1`);
  }

  try {
    await signIn("google-registration", {
      registrationId,
      privacyAccepted: "on",
      redirectTo: `/${locale}/account/profile`,
    });
  } catch (error) {
    if (!(error instanceof AuthError)) throw error;
    // No identity data is passed through the URL.
    redirect(`/${locale}/id/login?oauthError=registration_failed`);
  }
}

export async function cancelGoogleRegistrationAction(formData: FormData) {
  const pending = await getPendingGoogleRegistration();
  const locale = formData.get("locale") === "de" ? "de" : "uz";
  if (pending && formData.get("registrationId") === pending.registrationId) {
    await clearPendingGoogleRegistration();
  }
  redirect(`/${locale}/id/login`);
}
