import { getServiceCatalogEntry } from "../../data/professional-service-catalog";
import type { SupportedContentLocale } from "../../types/service";

// A service ID is data, never a command to execute or an arbitrary external URL.
export function serviceIdFromCommand(command: string): string | null {
  const match = /^\/svc_([a-z0-9-]{1,27})$/.exec(command);
  return match && getServiceCatalogEntry(match[1], "uz") ? match[1] : null;
}

export function parseServiceStart(payload: string | undefined): { id: string; locale: SupportedContentLocale } | null {
  const match = /^svc_(uz|de)_([a-z0-9-]{1,27})$/.exec(payload ?? "");
  if (!match) return null;
  const id = serviceIdFromCommand(`/svc_${match[2]}`);
  return id ? { id, locale: match[1] === "de" ? "de" : "uz" } : null;
}

// Keep historical requests understandable even if a catalogue entry is later removed.
export function serviceInquiryLabel(id: string, locale: SupportedContentLocale): string {
  const entry = getServiceCatalogEntry(id, locale);
  return entry ? `${entry.categoryTitle} · ${entry.title}` : id;
}
