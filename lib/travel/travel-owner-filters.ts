import type { TravelListing } from "@/types/travel";

export const ownerServices = ["all", "ride", "companion", "parcel"] as const;
export type OwnerTravelService = (typeof ownerServices)[number];
export const ownerStatuses = ["all", "published", "draft", "expired", "closed", "hidden"] as const;
export type OwnerTravelStatus = (typeof ownerStatuses)[number];
export type OwnerListingStatus = Exclude<OwnerTravelStatus, "all">;

export function parseOwnerTravelService(value: unknown): OwnerTravelService {
  return ownerServices.find(item => item === value) ?? "all";
}

export function parseOwnerTravelStatus(value: unknown): OwnerTravelStatus {
  return ownerStatuses.find(item => item === value) ?? "all";
}

/** Same expiry boundary as public discovery. A missing expiry is not publicly visible. */
export function ownerListingStatus(item: Pick<TravelListing, "status" | "expiresAt">, now: number): OwnerListingStatus | null {
  if (item.status === "removed") return null;
  if (item.status !== "published") return item.status;
  return item.expiresAt !== null && Date.parse(item.expiresAt) > now ? "published" : "expired";
}

/** The existing publish mutation also requires a future departure. */
export function canPublishOwnerListing(item: Pick<TravelListing, "status" | "departureAt" | "expiresAt">, now: number): boolean {
  return item.status === "draft" && Date.parse(item.departureAt) > now
    && item.expiresAt !== null && Date.parse(item.expiresAt) > now;
}

export function matchesOwnerService(item: Pick<TravelListing, "kind">, service: OwnerTravelService): boolean {
  return service === "all" || item.kind.startsWith(`${service}_`);
}

export function ownerTravelHref(service: OwnerTravelService, status: OwnerTravelStatus): string {
  const params = new URLSearchParams();
  if (service !== "all") params.set("service", service);
  if (status !== "all") params.set("status", status);
  const query = params.toString();
  return query ? `/safar/mine?${query}` : "/safar/mine";
}
