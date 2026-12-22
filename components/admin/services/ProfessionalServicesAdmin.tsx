import { Link } from "@/i18n/navigation";
import { getDb } from "@/lib/db";
import { getServiceCategories } from "@/data/professional-service-catalog";
import { listProfessionalServices } from "@/lib/services/professional-service-repository";
import { serviceStatuses } from "@/lib/services/professional-service-model";
import type { SupportedContentLocale } from "@/types/service";
import ProfessionalServiceForm from "./ProfessionalServiceForm";

type Filters={ view?:string|string[]; edit?:string|string[]; create?:string|string[]; status?:string|string[]; category?:string|string[] };
const linkClass="inline-flex min-h-10 items-center rounded-lg border border-slate-300 px-4 text-sm font-medium hover:border-teal-600 dark:border-slate-700";
export default async function ProfessionalServicesAdmin({locale,filters}:{locale:SupportedContentLocale;filters:Filters}) {
  const t=(uz:string,de:string)=>locale==="de"?de:uz;
  const rows=await listProfessionalServices(getDb());
  const categories=getServiceCategories(locale);
  const labels={draft:t("Qoralama","Entwurf"),published:t("E’lon qilingan","Veröffentlicht"),archived:t("Arxivlangan","Archiviert")};
  const status=serviceStatuses.find(value=>value===filters.status);
  const category=categories.find(value=>value.id===filters.category);
  const editing=typeof filters.edit==="string"?rows.find(row=>row.id===filters.edit):undefined;
  const creating=filters.create==="1";
  const invalidEdit=typeof filters.edit==="string"&&!editing;
  const displayed=rows.filter(row=>(!status||status===row.status)&&(!category||category.id===row.category));
  const filterHref=(nextStatus?:string,nextCategory?:string)=>{
    const params=new URLSearchParams();
    if(nextStatus)params.set("status",nextStatus);
    if(nextCategory)params.set("category",nextCategory);
    return "/admin/services"+(params.size?"?"+params.toString():"");
  };
  return <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-950 dark:bg-slate-950 dark:text-slate-100 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="space-y-5 border-b border-slate-200 pb-6 dark:border-slate-700">
        <Link href="/admin" className="text-sm text-teal-700 dark:text-teal-300">← {t("Admin paneli","Adminbereich")}</Link>
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t("Professional xizmatlar","Professionelle Dienstleistungen")}</h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{t("Xizmatlar katalogini o‘zbek va nemis tillarida boshqaring.","Verwalten Sie den Dienstleistungskatalog auf Usbekisch und Deutsch.")}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/services?create=1" className="inline-flex min-h-10 items-center rounded-lg bg-teal-700 px-4 text-sm font-semibold !text-white">{t("Yangi xizmat","Neue Dienstleistung")}</Link>
            <Link href="/services" className={linkClass}>{t("Ommaviy katalog","Öffentlicher Katalog")}</Link>
            <Link href="/admin/bot/inbox?kind=service" className={linkClass}>{t("Murojaatlar","Anfragen")}</Link>
          </div>
        </div>
      </header>
      {creating || editing ? <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
        <h2 className="mb-5 text-2xl font-semibold">{creating?t("Yangi xizmat","Neue Dienstleistung"):t("Xizmatni tahrirlash","Dienstleistung bearbeiten")}</h2>
        <ProfessionalServiceForm key={creating?"new":editing?.id} locale={locale} service={creating?null:editing??null} categories={categories}/>
      </section> : <>
        {invalidEdit&&<p role="alert">{t("Xizmat topilmadi.","Dienstleistung nicht gefunden.")}</p>}
        <nav aria-label={t("Xizmat holati","Status")} className="flex flex-wrap gap-2">
          {[{id:undefined,title:t("Barchasi","Alle"),count:rows.length},...serviceStatuses.map(id=>({id,title:labels[id],count:rows.filter(row=>row.status===id).length}))].map(item=><Link key={item.id??"all"} href={filterHref(item.id,category?.id)} aria-current={status===item.id?"page":undefined} className={`${linkClass} ${status===item.id?"bg-teal-700 !text-white border-teal-700":""}`}>{item.title} · {item.count}</Link>)}
        </nav>
        <nav aria-label={t("Kategoriyalar","Kategorien")} className="flex flex-wrap gap-2">
          <Link href={filterHref(status)} aria-current={!category?"page":undefined} className={`${linkClass} ${!category?"bg-slate-200 dark:bg-slate-800":""}`}>{t("Barcha kategoriyalar","Alle Kategorien")}</Link>
          {categories.map(group=><Link key={group.id} href={filterHref(status,group.id)} aria-current={category?.id===group.id?"page":undefined} className={`${linkClass} ${category?.id===group.id?"bg-slate-200 dark:bg-slate-800":""}`}>{group.title}</Link>)}
        </nav>
        <div className="space-y-5">
          {(category?[category]:categories).map(group=>{
            const entries=displayed.filter(row=>row.category===group.id);
            return <section key={group.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-700">
                <h2 className="text-lg font-semibold">{group.title}</h2><span className="text-sm text-slate-500">{entries.length}</span>
              </div>
              {entries.length===0?<p className="p-5 text-sm text-slate-500">{t("Xizmatlar yo‘q.","Keine Dienstleistungen.")}</p>:<ul className="divide-y divide-slate-200 dark:divide-slate-800">
                {entries.map(row=><li key={row.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium break-words">{row[`title_${locale}`]}</p>
                    <p className="mt-1 text-xs text-slate-500">{t("Tartib","Reihenfolge")}: {row.position}</p>
                  </div>
                  <span className={`rounded-md px-2 py-1 text-xs font-medium ${row.status==="published"?"bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300":"bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}>{labels[row.status]}</span>
                  <Link href={`/admin/services?edit=${encodeURIComponent(row.id)}`} className={linkClass}>{t("Tahrirlash","Bearbeiten")}</Link>
                </li>)}
              </ul>}
            </section>;
          })}
        </div>
      </>}
      <Link href="/admin/services?view=legacy" className="inline-block text-sm text-slate-500 underline underline-offset-4">{t("Avvalgi xizmatlar katalogi","Früherer Dienstleistungskatalog")}</Link>
    </div>
  </main>;
}
