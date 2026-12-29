import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { countryLabel } from "@/lib/travel/travel-regions";
import { travelCityLabel, travelRouteHref, type TravelService, type SuggestedTravelRoute } from "@/lib/travel/travel-routes";
import type { TravelRouteSummary } from "@/lib/travel/travel-repository";
import styles from "./TravelEditorial.module.css";

type Props = {
  locale: "uz" | "de";
  service: TravelService;
  routes: readonly SuggestedTravelRoute[];
  summaries: readonly TravelRouteSummary[];
};

export default function TravelSuggestedRoutes({ locale, service, routes, summaries }: Props) {
  const de = locale === "de";
  const priceFormatter = new Intl.NumberFormat(de ? "de-DE" : "uz-UZ", { style: "currency", currency: "EUR", maximumFractionDigits: 2 });
  const byId = new Map(summaries.map(summary => [summary.routeId, summary]));
  const label = (endpoint: SuggestedTravelRoute["from"]) =>
    endpoint.city ? travelCityLabel(endpoint.city, locale) : countryLabel(endpoint.country, locale);
  return (
    <section className={styles.suggestedRoutes} aria-labelledby="suggested-travel-routes">
      <div className={styles.suggestedHeading}>
        <h2 id="suggested-travel-routes">{de ? "Verbindungen entdecken" : "Yönalişlarni kaşf eting"}</h2>
        <small>{de ? "Illustrative Stadtbilder" : "Şaharlarning illyustrativ rasmlari"}</small>
      </div>
      <ul className={styles.suggestedGrid}>
        {routes.map(route => {
          const summary = byId.get(route.id);
          const count = summary?.count ?? 0;
          const min = summary?.minOfferPriceEur;
          return (
            <li key={route.id}>
              <Link href={travelRouteHref(service, route)} className={styles.suggestedCard}>
                <div className={styles.suggestedImage}>
                  <Image src={`/images/travel/routes/${route.image}.webp`} alt="" fill sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw" />
                </div>
                <div className={styles.suggestedBody}>
                  <div className={styles.suggestedRoute}>
                    <span>{label(route.from)}</span>
                    <ArrowRight aria-hidden="true" size={20} />
                    <strong>{label(route.to)}</strong>
                  </div>
                  <div className={styles.suggestedFooter}>
                    <div className={styles.suggestedMeta}>
                      <span>{!summary ? (de ? "Anzeigen suchen" : "E’lonlarni qidiriş") : count > 0 ? (de ? `${count} ${count === 1 ? "Anzeige" : "Anzeigen"}` : `${count} ta e’lon`) : (de ? "Noch keine Anzeigen" : "Hozirça e’lon yöq")}</span>
                      {count > 0 && min != null && Number.isFinite(min) && (
                        <strong>{min === 0 ? (de ? "Kostenloses Angebot" : "Bepul taklif bor") : (de ? `Angebote ab ${priceFormatter.format(min)}` : `Takliflar ${priceFormatter.format(min)} dan`)}</strong>
                      )}
                    </div>
                    <span className={styles.suggestedArrow} aria-hidden="true"><ArrowUpRight size={22} strokeWidth={1.7} /></span>
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
