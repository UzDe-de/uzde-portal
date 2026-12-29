import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import Header from "@/components/Header";
import { ArrowLeft } from "lucide-react";
import editorial from "@/components/travel/TravelEditorial.module.css";
import styles from "@/components/travel/CreateTravelForm.module.css";
import Footer from "@/components/Footer";
import { Link } from "@/i18n/navigation";
import { requirePublicUser } from "@/lib/auth/user";
import { getOwnTravelListingById } from "@/lib/travel/travel-repository";
import CreateTravelForm from "@/components/travel/CreateTravelForm";
import { deleteTravelImageAction } from "@/app/travel/mine/image-actions";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Safarlar | Edit listing", robots: { index: false, follow: false } };
export default async function EditTravelPage({ params }: { params: Promise<{ id: string }> }) {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const user = await requirePublicUser(locale, "/safar/mine");
  const { id } = await params;
  const listing = await getOwnTravelListingById(id, user.user.id);
  if (!listing) notFound();
  return (
    <div className={editorial.surface}>
      <Header />
      <main className={styles.page}>
        <Link href="/safar/mine" className={styles.back}><ArrowLeft size={17} aria-hidden="true" />{locale === "de" ? "Meine Anzeigen" : "Mening e’lonlarim"}</Link>
        <h1 className={styles.heading}>{locale === "de" ? "Anzeige bearbeiten" : "E’lonni tahrirlaş"}</h1>
        {listing.imageKey && <div className={styles.currentImage}>
          <Image src={`/api/travel/images/${listing.id}`} alt={locale === "de" ? "Aktuelles Anzeigenbild" : "Joriy e’lon rasmi"} width={120} height={90} unoptimized />
          <div>
            <p>{locale === "de" ? "Aktuelles Bild" : "Joriy rasm"}</p>
            <form action={deleteTravelImageAction}>
              <input type="hidden" name="listingId" value={listing.id} />
              <input type="hidden" name="locale" value={locale} />
              <button type="submit" className="rounded-lg border border-red-300 px-4 py-2 text-sm text-red-700 dark:text-red-300">{locale === "de" ? "Bild entfernen" : "Rasmni öçiriş"}</button>
            </form>
          </div>
        </div>}
        <CreateTravelForm locale={locale} listing={listing} />
      </main>
      <Footer />
    </div>
  );
}
