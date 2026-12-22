import type { SupportedContentLocale } from "../../types/service";

export const serviceCategories = ["web", "it", "career", "education"] as const;
export type ProfessionalCategory = (typeof serviceCategories)[number];
export const serviceStatuses = ["draft", "published", "archived"] as const;
export type ProfessionalStatus = (typeof serviceStatuses)[number];

export type ProfessionalService = {
  id: string;
  category: ProfessionalCategory;
  position: number;
  status: ProfessionalStatus;
  title_uz: string; title_de: string;
  description_uz: string; description_de: string;
  includes_uz: string[]; includes_de: string[];
  note_uz: string; note_de: string;
  revision: number;
};
export type ProfessionalInput = Omit<ProfessionalService, "id" | "revision">;
export type ServiceLookupRow = Pick<ProfessionalService, "id" | "category" | "status" | "title_uz" | "title_de">;
export type ServiceLookup = ReadonlyMap<string, ServiceLookupRow>;

export function isServiceId(value: string) {
  return value.length <= 27 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}
export function lookupServices(rows: readonly ServiceLookupRow[]): ServiceLookup {
  return new Map(rows.map(row => [row.id, row]));
}

export function readProfessionalInput(form: FormData, editing: boolean): ProfessionalInput | null {
  const read = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const category = serviceCategories.find(value => value === read("category"));
  const status = editing ? serviceStatuses.find(value => value === read("status")) : "draft";
  const positionRaw = read("position");
  const position = Number(positionRaw);
  if (!category || !status || !/^\d{1,6}$/.test(positionRaw) || !Number.isSafeInteger(position) || position > 999999) return null;
  const detail = (locale: SupportedContentLocale) => {
    const title = read("title_" + locale);
    const description = read("description_" + locale);
    const includes = read("includes_" + locale).split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    const note = read("note_" + locale);
    if (!title || title.length > 200 || !description || description.length > 5000 || !includes.length || includes.length > 15 || includes.some(line => line.length > 500) || note.length > 2000) return null;
    if ([title, description, note, ...includes].some(text => text.includes("\0"))) return null;
    return { title, description, includes, note };
  };
  const uz = detail("uz"), de = detail("de");
  if (!uz || !de) return null;
  return { category, status, position, title_uz: uz.title, title_de: de.title, description_uz: uz.description, description_de: de.description, includes_uz: uz.includes, includes_de: de.includes, note_uz: uz.note, note_de: de.note };
}
