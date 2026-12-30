import { getDb } from "@/lib/db";
import {
  FRESH_CONTENT_HOURS,
  FRESHNESS_REFRESH_MS,
  parseFreshnessSections,
  type FreshnessSection,
} from "./freshness";

/**
 * Mirror the public catalogue visibility rules. Editorial tables without a
 * publication timestamp use created_at, never updated_at (editing is not news).
 * Only fixed, application-owned SQL is interpolated.
 */
const sections = [
  ["/news", "news_articles", "published_at", "status = 'published'"],
  ["/guide", "guide_articles", "created_at", "status = 'published'"],
  ["/jobs", "job_guides", "created_at", "status = 'published'"],
  ["/services", "services", "created_at", "status = 'published'"],
  ["/specialists", "specialists", "created_at", "status = 'published'"],
  ["/telegram", "telegram_groups", "created_at", "status = 'published'"],
  ["/events", "events", "created_at", `status = 'published' AND (
    event_status = 'planning' OR
    (event_status = 'scheduled' AND COALESCE(end_date, start_date) >= CURRENT_DATE)
  )`],
  ["/market", "market_listings m JOIN locations l ON l.id = m.location_id", "m.published_at", `m.status IN ('published', 'reserved')
    AND (m.expires_at IS NULL OR m.expires_at > NOW())
    AND l.status = 'active' AND l.country_code = 'DE' AND l.location_type = 'city'`],
  ["/travel", "travel_listings", "published_at", "status = 'published' AND expires_at > NOW()"],
  ["/community", "questions", "created_at", "status = 'published'"],
] as const satisfies readonly (readonly [FreshnessSection, string, string, string])[];

const query = sections.map(([section, table, timestamp, visibility]) => `
  SELECT '${section}' AS section WHERE EXISTS (
    SELECT 1 FROM ${table}
    WHERE ${visibility}
      AND ${timestamp} > NOW() - ($1::integer * INTERVAL '1 hour')
      AND ${timestamp} <= NOW()
  )
`).join(" UNION ALL ");

let cached: { sections: FreshnessSection[]; expiresAt: number } | undefined;
let pending: Promise<FreshnessSection[]> | undefined;

/** Shared, bounded cache and in-flight deduplication: one query, not one per link. */
export async function getNavigationFreshness(): Promise<FreshnessSection[]> {
  if (cached && Date.now() < cached.expiresAt) return cached.sections;
  if (pending) return pending;

  pending = (async () => {
    const result = await getDb().query<{ section: string }>(query, [FRESH_CONTENT_HOURS]);
    const fresh = parseFreshnessSections(result.rows.map((row) => row.section));
    cached = { sections: fresh, expiresAt: Date.now() + FRESHNESS_REFRESH_MS };
    return fresh;
  })();

  try {
    return await pending;
  } finally {
    pending = undefined;
  }
}
