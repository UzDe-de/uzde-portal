import "server-only";
import { randomBytes } from "node:crypto";
import type { Pool, PoolClient } from "pg";
import { getServiceCategories, type CatalogGroup } from "../../data/professional-service-catalog";
import type { SupportedContentLocale } from "../../types/service";
import { lookupServices, type ProfessionalInput, type ProfessionalService, type ServiceLookupRow } from "./professional-service-model";

type Queryable = Pool | PoolClient;
const fields = "id,category,position,status,title_uz,title_de,description_uz,description_de,includes_uz,includes_de,note_uz,note_de,revision";
const table = "uzde_professional_services";

export async function listProfessionalServices(db: Queryable, publishedOnly = false) {
  return (await db.query<ProfessionalService>(`SELECT ${fields} FROM ${table}${publishedOnly ? " WHERE status='published'" : ""} ORDER BY position,id`)).rows;
}

export async function getPublishedServiceCatalog(db: Queryable, locale: SupportedContentLocale): Promise<readonly CatalogGroup[]> {
  const rows = await listProfessionalServices(db, true);
  return getServiceCategories(locale).map(group => ({
    ...group,
    items: rows.filter(row => row.category === group.id).map(row => ({
      id: row.id, title: row[`title_${locale}`], description: row[`description_${locale}`],
      includes: row[`includes_${locale}`], note: row[`note_${locale}`] || undefined,
    })),
  }));
}

export async function loadServiceLookup(db: Queryable) {
  const rows = (await db.query<ServiceLookupRow>(`SELECT id,category,status,title_uz,title_de FROM ${table}`)).rows;
  return lookupServices(rows);
}

const values = (input: ProfessionalInput) => [input.category,input.position,input.status,input.title_uz,input.title_de,input.description_uz,input.description_de,input.includes_uz,input.includes_de,input.note_uz,input.note_de];

export async function createProfessionalService(db: Queryable, input: ProfessionalInput) {
  const id = "svc-" + randomBytes(10).toString("hex");
  await db.query(`INSERT INTO ${table}
    (id,category,position,status,title_uz,title_de,description_uz,description_de,includes_uz,includes_de,note_uz,note_de)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`, [id,...values({...input,status:"draft"})]);
  return id;
}

export async function updateProfessionalService(db: Queryable, id: string, revision: number, input: ProfessionalInput) {
  // Optimistic locking prevents a stale edit from overwriting a newer edit or publication.
  const result = await db.query(`UPDATE ${table} SET category=$1,position=$2,status=$3,title_uz=$4,title_de=$5,
    description_uz=$6,description_de=$7,includes_uz=$8,includes_de=$9,note_uz=$10,note_de=$11,
    revision=revision+1,updated_at=NOW() WHERE id=$12 AND revision=$13`, [...values(input),id,revision]);
  return result.rowCount === 1;
}
