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

  const linkClassName = "inline-flex min-h-11 items-center justify-center gap-2 rounded-[6px] border border-teal-700/60 px-4 py-2 text-sm font-semibold leading-5 !text-teal-800 transition-colors hover:border-teal-700 hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 motion-reduce:transition-none dark:border-teal-400/60 dark:!text-teal-300 dark:hover:border-teal-300 dark:hover:bg-teal-950/40";

  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      <a href={href} className={linkClassName}>
        {de ? "Anfrage per E-Mail" : "E-mail orqali murojaat"} <span aria-hidden="true">↗</span>
      </a>
      <a href={telegramHref} target="_blank" rel="noopener noreferrer" className={linkClassName}>
        {de ? "Anfrage per Telegram" : "Telegram orqali murojaat"} <span aria-hidden="true">↗</span>
      </a>
    </div>
  );
}
