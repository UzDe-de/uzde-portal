/** Shared navigation contract; no database or browser imports. */
export const FRESH_CONTENT_HOURS = 72;
export const FRESHNESS_REFRESH_MS = 60_000;

export const freshnessSections = [
  "/news", "/guide", "/jobs", "/services", "/specialists", "/telegram",
  "/events", "/market", "/travel", "/community",
] as const;

export type FreshnessSection = (typeof freshnessSections)[number];

export function freshnessSectionForHref(href: string): FreshnessSection | undefined {
  const canonical = href === "/safar" ? "/travel" : href;
  return freshnessSections.find((section) => section === canonical);
}

export function parseFreshnessSections(value: unknown): FreshnessSection[] {
  if (!Array.isArray(value)) return [];
  return freshnessSections.filter((section) => value.includes(section));
}
