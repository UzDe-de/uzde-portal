import type { TravelCountry } from "./travel-regions";

export type TravelService = "ride" | "companion" | "parcel";
type Locale = "uz" | "de";
type Endpoint = Readonly<{ country: TravelCountry; city?: string }>;
export type SuggestedTravelRoute = Readonly<{
  id: string;
  from: Endpoint;
  to: Endpoint;
  image: string;
}>;

// These are editorial shortcuts, not a ranking of demand.
const routes: Record<TravelService, readonly SuggestedTravelRoute[]> = {
  ride: [
    { id: "berlin-hamburg", from: { country: "DE", city: "Berlin" }, to: { country: "DE", city: "Hamburg" }, image: "hamburg" },
    { id: "frankfurt-koeln", from: { country: "DE", city: "Frankfurt" }, to: { country: "DE", city: "Köln" }, image: "koeln" },
    { id: "hamburg-berlin", from: { country: "DE", city: "Hamburg" }, to: { country: "DE", city: "Berlin" }, image: "berlin" },
  ],
  companion: [
    { id: "toshkent-frankfurt", from: { country: "UZ", city: "Toshkent" }, to: { country: "DE", city: "Frankfurt" }, image: "frankfurt" },
    { id: "samarqand-berlin", from: { country: "UZ", city: "Samarqand" }, to: { country: "DE", city: "Berlin" }, image: "berlin" },
    { id: "frankfurt-toshkent", from: { country: "DE", city: "Frankfurt" }, to: { country: "UZ", city: "Toshkent" }, image: "toshkent" },
  ],
  parcel: [
    { id: "de-uz", from: { country: "DE" }, to: { country: "UZ" }, image: "toshkent" },
    { id: "uz-de", from: { country: "UZ" }, to: { country: "DE" }, image: "frankfurt" },
    { id: "frankfurt-samarqand", from: { country: "DE", city: "Frankfurt" }, to: { country: "UZ", city: "Samarqand" }, image: "samarqand" },
  ],
};

export const suggestedTravelRoutes = (service: TravelService) => routes[service];

const cityAliases = [
  ["Toshkent", "Toşkent", "Taschkent", "Tashkent", "Ташкент", "Тошкент"],
  ["Samarqand", "Samarkand", "Самарканд", "Самарқанд"],
  ["Köln", "Koeln", "Cologne", "Koln"],
  ["München", "Muenchen", "Munich", "Munchen"],
  ["Düsseldorf", "Duesseldorf", "Dusseldorf"],
  ["Frankfurt", "Frankfurt am Main", "Frankfurt/Main", "Frankfurt am main"],
  ["Buxoro", "Buchara", "Bukhara", "Бухара"],
  ["Farg‘ona", "Farǵona", "Farg'ona", "Fergana", "Fargona", "Фергана"],
  ["Münster", "Muenster", "Munster"],
] as const;

export function cleanTravelCity(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const city = value.trim();
  return city && city.length <= 120 ? city : undefined;
}

export function travelCitySearchNames(value: unknown): string[] | null {
  const clean = cleanTravelCity(value);
  if (!clean) return null;
  const key = clean.toLowerCase();
  const group = cityAliases.find(names => names.some(name => name.toLowerCase() === key));
  return group ? Array.from(new Set(group.map(name => name.toLowerCase()))) : [key];
}

export function travelCityLabel(city: string, locale: Locale): string {
  if (locale === "de") {
    if (city === "Toshkent") return "Taschkent";
    if (city === "Samarqand") return "Samarkand";
  }
  if (locale === "uz" && city === "Toshkent") return "Toşkent";
  return city;
}

export function travelRouteHref(service: TravelService, route: SuggestedTravelRoute): string {
  const params = new URLSearchParams({ service, from: route.from.country, to: route.to.country });
  if (route.from.city) params.set("fromCity", route.from.city);
  if (route.to.city) params.set("toCity", route.to.city);
  return `/safar?${params.toString()}`;
}
