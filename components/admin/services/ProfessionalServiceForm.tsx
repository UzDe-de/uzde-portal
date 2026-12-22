"use client";

import { useActionState, useState, type ChangeEvent } from "react";
import { Link } from "@/i18n/navigation";
import { saveProfessionalAction } from "@/app/[locale]/admin/services/professional-actions";
import { serviceStatuses, type ProfessionalService } from "@/lib/services/professional-service-model";
import type { SupportedContentLocale } from "@/types/service";

const field = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";
export default function ProfessionalServiceForm({locale,service,categories}: {
  locale: SupportedContentLocale;
  service: ProfessionalService | null;
  categories: readonly {id:string;title:string}[];
}) {
  const t = (uz:string,de:string) => locale==="de" ? de : uz;
  const [state,action,pending] = useActionState(saveProfessionalAction.bind(null,service?.id ?? null),{error:""});
  const [values,setValues] = useState<Record<string,string>>(() => ({
    category: service?.category ?? "web", position: String(service?.position ?? 100), status: service?.status ?? "draft",
    title_uz: service?.title_uz ?? "", title_de: service?.title_de ?? "",
    description_uz: service?.description_uz ?? "", description_de: service?.description_de ?? "",
    includes_uz: service?.includes_uz.join("\n") ?? "", includes_de: service?.includes_de.join("\n") ?? "",
    note_uz: service?.note_uz ?? "", note_de: service?.note_de ?? "",
  }));
  const change = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const {name,value} = event.target;
    setValues(previous => ({...previous,[name]:value}));
  };
  const statuses={draft:t("Qoralama","Entwurf"),published:t("E’lon qilingan","Veröffentlicht"),archived:t("Arxivlangan","Archiviert")};
  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="revision" value={service?.revision ?? 0}/>
      <fieldset disabled={pending} className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block text-sm font-medium">{t("Kategoriya","Kategorie")}
            <select className={field} name="category" value={values.category} onChange={change} required>{categories.map(category=><option key={category.id} value={category.id}>{category.title}</option>)}</select>
          </label>
          <label className="block text-sm font-medium">{t("Tartib raqami","Reihenfolge")}
            <input className={field} name="position" type="number" min={0} max={999999} step={1} required value={values.position} onChange={change}/>
          </label>
          {service ? <label className="block text-sm font-medium">{t("Holat","Status")}
            <select className={field} name="status" value={values.status} onChange={change}>{serviceStatuses.map(status=><option key={status} value={status}>{statuses[status]}</option>)}</select>
          </label> : <p className="self-end text-sm text-slate-600 dark:text-slate-400">{t("Yangi xizmat qoralama bo‘lib saqlanadi.","Neue Dienstleistungen werden als Entwurf gespeichert.")}</p>}
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          {(["uz","de"] as const).map(language=>(
            <section key={language} className="space-y-4 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
              <h2 className="text-lg font-semibold">{language==="uz"?"O‘zbekcha (UZ)":"Deutsch (DE)"}</h2>
              <label className="block text-sm font-medium">{t("Xizmat nomi","Titel")}
                <input className={field} name={`title_${language}`} required maxLength={200} value={values[`title_${language}`]} onChange={change}/>
              </label>
              <label className="block text-sm font-medium">{t("Batafsil ma’lumot","Beschreibung")}
                <textarea className={field} name={`description_${language}`} required rows={6} maxLength={5000} value={values[`description_${language}`]} onChange={change}/>
              </label>
              <label className="block text-sm font-medium">{t("Xizmat tarkibi (har qatorga bittadan)","Leistungsumfang (je Zeile ein Punkt)")}
                <textarea className={field} name={`includes_${language}`} required rows={6} maxLength={7515} value={values[`includes_${language}`]} onChange={change}/>
              </label>
              <label className="block text-sm font-medium">{t("Qo‘shimcha izoh (ixtiyoriy)","Hinweis (optional)")}
                <textarea className={field} name={`note_${language}`} rows={3} maxLength={2000} value={values[`note_${language}`]} onChange={change}/>
              </label>
            </section>
          ))}
        </div>
        {state.error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{state.error}</p>}
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" className="rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">{pending?t("Saqlanmoqda…","Wird gespeichert…"):t("Saqlash","Speichern")}</button>
          <Link href="/admin/services" className="text-sm underline underline-offset-4">{t("Bekor qilish","Abbrechen")}</Link>
        </div>
      </fieldset>
    </form>
  );
}
