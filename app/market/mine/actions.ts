"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "@/i18n/navigation";
import { getLocale } from "next-intl/server";
import { requirePublicUser } from "@/lib/auth/user";
import { changeOwnMarketListingStatus, removeOwnMarketListing, renewOwnMarketListing } from "@/lib/market/market-contribution-repository";

export async function changeMarketStatusAction(formData: FormData): Promise<void> {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const context = await requirePublicUser(locale, "/market/mine");
  const listingId = formData.get("listingId");
  const operation = formData.get("operation");
  if (typeof listingId !== "string" ||
      (operation !== "renew" && operation !== "publish" && operation !== "reserve" && operation !== "reactivate" && operation !== "closePublished" && operation !== "closeReserved")) {
    throw new Error("Invalid market action.");
  }
  const changed = operation === "renew"
    ? await renewOwnMarketListing(listingId, context.user.id)
    : await changeOwnMarketListingStatus({
    listingId,
    authorUserId: context.user.id,
    from: operation === "publish" ? "draft" : operation === "reserve" || operation === "closePublished" ? "published" : "reserved",
    to: operation === "reserve" ? "reserved" : operation === "closePublished" || operation === "closeReserved" ? "closed" : "published",
  });
  if (!changed) throw new Error("Listing unavailable or its status has changed.");
  revalidatePath(`/${locale}/market`);
  revalidatePath(`/${locale}/market/mine`);
  revalidatePath(`/${locale}/market/[slug]`, "page");
  if (operation === "closePublished" || operation === "closeReserved") redirect({ href: "/market/mine", locale });
}

export async function removeMarketListingAction(formData: FormData): Promise<void> {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const context = await requirePublicUser(locale, "/market/mine");
  const listingId = formData.get("listingId");
  if (typeof listingId !== "string" || !/^[1-9]\d*$/.test(listingId)) {
    throw new Error("Invalid listing ID.");
  }
  const removed = await removeOwnMarketListing({
    listingId,
    authorUserId: context.user.id,
  });
  if (!removed) throw new Error("Listing unavailable or already removed.");
  revalidatePath(`/${locale}/market`);
  revalidatePath(`/${locale}/market/mine`);
  revalidatePath(`/${locale}/market/[slug]`, "page");
  revalidatePath(`/${locale}/market/sellers/[id]`, "page");
  redirect({ href: "/market/mine", locale });
}
