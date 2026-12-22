type Props = Readonly<{ service: string; serviceId: string; locale: "uz" | "de"; email: string }>;

export default function ServiceContactLink({ service, serviceId, locale, email }: Props) {
  const de = locale === "de";
  const subject = de
    ? `UzDe — Anfrage zu ${service}`
    : `UzDe — ${service} böyiça murojaat`;
  const body = de
    ? `Guten Tag,\n\nich interessiere mich für folgende Dienstleistung: ${service}.\n\nMeine Anfrage:\n\nMit freundlichen Grüßen`
    : `Assalomu alaykum,\n\nMen quyidagi xizmat böyiça boǵlanmoqçiman: ${service}.\n\nMening talabim:\n\nHurmat bilan`;
  const href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  const telegramHref = `https://t.me/UzDeAppBot?start=svc_${locale}_${encodeURIComponent(serviceId)}`;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1">
      <a href={telegramHref} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-teal-800 px-4 py-2 text-sm font-semibold !text-white transition-colors hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:bg-teal-300 dark:!text-teal-950 dark:hover:bg-teal-200">
        {de ? "Anfrage per Telegram" : "Telegram orqali murojaat"} <span aria-hidden="true">↗</span>
      </a>
      <a href={href} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-teal-800 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:text-teal-300">
        {de ? "Per E-Mail" : "E-mail orqali"} <span aria-hidden="true">↗</span>
      </a>
    </div>
  );
}
