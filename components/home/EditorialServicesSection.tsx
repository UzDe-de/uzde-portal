import Image from "next/image";
import { getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getServiceCategories } from "@/data/professional-service-catalog";

type CardPresentation = Readonly<{
  slug: string;
  categoryUz: string;
  categoryDe: string;
  descUz: string;
  descDe: string;
}>;

// The catalogue owns the category order and titles. Only card presentation lives here.
const entries: Readonly<Record<string, CardPresentation | undefined>> = {
  web: {
    slug: "web-development",
    categoryUz: "WEB",
    categoryDe: "WEB",
    descUz: "Web-saytlar, onlayn dökonlar va biznes tizimlari.",
    descDe: "Websites, Onlineshops und digitale Geschäftslösungen.",
  },
  it: {
    slug: "it-support",
    categoryUz: "IT",
    categoryDe: "IT",
    descUz: "Kompyuterlar, Microsoft 365, fayl serverlari va tarmoqlar.",
    descDe: "Computer, Microsoft 365, Dateiserver und Netzwerke.",
  },
  career: {
    slug: "bewerbung",
    categoryUz: "KARYERA",
    categoryDe: "KARRIERE",
    descUz: "CV, iş qidiriş, iş suhbatlari va Ausbildung arizalari.",
    descDe: "Lebenslauf, Jobsuche, Vorstellungsgespräche und Ausbildungsbewerbungen.",
  },
  education: {
    slug: "academic-documents",
    categoryUz: "TA’LIM",
    categoryDe: "BILDUNG",
    descUz: "Universitetga ariza, akademik hujjatlar va öqişga tayyorgarlik.",
    descDe: "Hochschulbewerbungen, akademische Unterlagen und Studienvorbereitung.",
  },
};

export default async function EditorialServicesSection() {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const de = locale === "de";
  const cards = getServiceCategories(locale).flatMap(({ id, title }) => {
    const entry = entries[id];
    return entry ? [{ ...entry, id, title }] : [];
  });

  return (
    <section
      aria-labelledby="uzde-services-title"
      className="border-b border-[#DADADA] bg-[#F7F7F7] px-[clamp(16px,3.3vw,112px)] py-12 text-[#202020] sm:py-16 lg:py-20 dark:border-[var(--uzde-home-border)] dark:bg-[var(--uzde-home-surface)] dark:text-zinc-100"
    >
      <div className="mx-auto max-w-[var(--uzde-layout-width)]">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">UZDE / KASBIY XIZMATLAR</p>
        <h2
          id="uzde-services-title"
          className="mx-auto mt-5 w-full text-center text-[clamp(24px,3vw,64px)] font-semibold leading-[1.05] tracking-[-0.01em] [word-spacing:0.08em] xl:whitespace-nowrap"
        >
          {de ? "IHR ZIEL. UNSERE LÖSUNG." : "SIZNING MAQSADINGIZ. BIZNING YEÇIMIMIZ."}
        </h2>
        <p className="mx-auto mt-6 max-w-[65ch] text-center text-base leading-7 text-zinc-600 sm:text-lg dark:text-zinc-400">
          {de
            ? "Praktische Dienstleistungen rund um digitale Technologien, IT, Karriere und Bildung."
            : "Germaniyada raqamli texnologiyalar, IT, karyera va ta’lim böyiça amaliy xizmatlar."}
        </p>

        <div className="mt-9 grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:items-stretch">
          {cards.map((entry, index) => (
            <Link
              key={entry.id}
              href={`/services?category=${encodeURIComponent(entry.id)}#services-catalog`}
              className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-colors hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600 dark:border-[var(--uzde-home-border)] dark:bg-[var(--uzde-home-card)] dark:hover:border-zinc-600"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                <Image
                  src={`/images/home/services/${entry.slug}-v2.webp`}
                  alt={entry.title}
                  fill
                  sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.035]"
                />
              </div>
              <div className="flex flex-col p-5 sm:p-6">
                <p className="text-xs font-medium tracking-[0.14em] text-teal-700 dark:text-teal-400">
                  {String(index + 1).padStart(2, "0")} / {de ? entry.categoryDe : entry.categoryUz}
                </p>
                <div className="mt-4 flex items-start justify-between gap-4">
                  <h3 className="min-w-0 text-[clamp(20px,1.6vw,28px)] font-semibold leading-tight tracking-[-0.03em]">
                    {entry.title}
                  </h3>
                  <span aria-hidden="true" className="shrink-0 text-2xl leading-none transition-transform group-hover:translate-x-1 group-hover:-translate-y-1">↗</span>
                </div>
                <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                  {de ? entry.descDe : entry.descUz}
                </p>
              </div>
            </Link>
          ))}
        </div>
        <Link
          href="/services"
          className="mt-10 inline-flex min-h-11 items-center border-b border-current text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600"
        >
          {de ? "Alle Dienstleistungen" : "Barça xizmatlar"} <span aria-hidden="true" className="ml-3">↗</span>
        </Link>
      </div>
    </section>
  );
}
