import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getOwnEditableMarketImages } from "@/lib/market/market-image-repository";
import EditMarketForm from "@/components/market/EditMarketForm";
import { Link } from "@/i18n/navigation";
import { requirePublicUser } from "@/lib/auth/user";
import { getEditableOwnMarketListing } from "@/lib/market/market-contribution-repository";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Market | Edit listing", robots: { index: false, follow: false } };
export default async function EditMarketPage({ params }: { params: Promise<{ slug: string }> }) {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const context = await requirePublicUser(locale, "/market/mine");
  const { slug: id } = await params;
  const listing = await getEditableOwnMarketListing(id, context.user.id);
  if (!listing) notFound();
  const images = await getOwnEditableMarketImages(listing.id, context.user.id);
  return <div className="min-h-screen bg-[var(--uzde-editorial-bg)] text-[var(--text-primary)] dark:bg-[var(--uzde-home-surface,#111419)]"><Header /><main data-market-theme className="mx-auto w-full max-w-[var(--uzde-layout-width)] px-[clamp(16px,3.3vw,112px)] pb-28 pt-32"><Link href="/market/mine" className="font-semibold text-emerald-700 dark:text-emerald-400">← {locale === "de" ? "Meine Anzeigen" : "Mening e’lonlarim"}</Link><h1 className="mb-7 mt-6 text-3xl font-bold">{locale === "de" ? "Anzeige bearbeiten" : "E’lonni tahrirlash"}</h1><EditMarketForm locale={locale} listing={listing} initialImages={images.map(({ id, status, position }) => ({ id, status, position }))} /></main><Footer /></div>;
}
