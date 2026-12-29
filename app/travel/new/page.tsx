import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CreateTravelForm from "@/components/travel/CreateTravelForm";
import editorial from "@/components/travel/TravelEditorial.module.css";
import styles from "@/components/travel/CreateTravelForm.module.css";
import { Link } from "@/i18n/navigation";
import { requirePublicUser } from "@/lib/auth/user";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Safarlar | New listing", robots: { index: false, follow: false } };

export default async function NewTravelPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const params = await searchParams;
  const initialCategory = params.service === "companion" || params.service === "parcel" ? params.service : "ride";
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  await requirePublicUser(locale, `/safar/new?service=${initialCategory}`);
  return (
    <div className={editorial.surface}>
      <Header />
      <main className={styles.page}>
        <Link href={`/safar?service=${initialCategory}`} className={styles.back}><ArrowLeft size={17} aria-hidden="true" />{locale === "de" ? "Reisen" : "Safarlar"}</Link>
        <CreateTravelForm key={initialCategory} locale={locale} initialCategory={initialCategory} />
      </main>
      <Footer />
    </div>
  );
}
