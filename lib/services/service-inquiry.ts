import { getServiceCategories } from "../../data/professional-service-catalog";
import type { SupportedContentLocale } from "../../types/service";
import { isServiceId, type ServiceLookup } from "./professional-service-model";

// Syntax check only. Publication state is checked against the database lookup.
export function parseServiceCommand(command: string): string | null {
  if (!command.startsWith("/svc_")) return null;
  const id = command.slice(5);
  return isServiceId(id) ? id : null;
}

export function serviceIdFromCommand(command: string, lookup: ServiceLookup): string | null {
  const id = parseServiceCommand(command);
  return id && lookup.get(id)?.status === "published" ? id : null;
}

export function parseServiceStart(payload: string | undefined, lookup: ServiceLookup): { id: string; locale: SupportedContentLocale } | null {
  const match = /^svc_(uz|de)_([a-z0-9-]{1,27})$/.exec(payload ?? "");
  if (!match) return null;
  const id = serviceIdFromCommand(`/svc_${match[2]}`, lookup);
  return id ? { id, locale: match[1] === "de" ? "de" : "uz" } : null;
}

// Historical requests retain their identifier even when the service is archived.
export function serviceInquiryLabel(id: string, locale: SupportedContentLocale, lookup: ServiceLookup): string {
  const entry = lookup.get(id);
  if (!entry) return id;
  const group = getServiceCategories(locale).find(group => group.id === entry.category);
  return `${group?.title ?? entry.category} · ${entry[`title_${locale}`]}`;
}
