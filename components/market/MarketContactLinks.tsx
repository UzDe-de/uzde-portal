import StartConversationButton from "@/components/messaging/StartConversationButton";
import MarketDetailIcon from "./MarketDetailIcon";
import type { ContactListingPreview } from "@/lib/messaging/conversation-intent";
import type { MarketContact } from "@/lib/market/market-contact";

type Props = {
  contact: MarketContact;
  title: string;
  locale: "uz" | "de";
  messaging?: { listingId: string; signedIn: boolean; preview: ContactListingPreview };
};

export default function MarketContactLinks({ contact, title, locale, messaging }: Props) {
  const links = [
    contact.telegram ? { label: "Telegram", icon: "send" as const, href: `https://t.me/${contact.telegram.replace(/^@/, "")}` } : null,
    contact.whatsapp ? { label: "WhatsApp", icon: "whatsapp" as const, href: `https://wa.me/${contact.whatsapp.slice(1)}` } : null,
    contact.phone ? { label: locale === "de" ? "Anrufen" : "Qo‘ng‘iroq qilish", icon: "phone" as const, href: `tel:${contact.phone}` } : null,
    contact.email ? { label: "Email", icon: "mail" as const, href: `mailto:${contact.email}?subject=${encodeURIComponent((locale === "de" ? "Anfrage zur Anzeige: " : "E’lon bo‘yicha murojaat: ") + title)}` } : null,
  ].filter((link): link is NonNullable<typeof link> => link !== null);
  if (!links.length && !messaging) return null;
  return <section className="space-y-3">

    <div className="grid gap-3 sm:grid-cols-2">
      {messaging && <div className="sm:col-span-2 [&_button]:rounded-[10px]"><StartConversationButton kind="market" listingId={messaging.listingId} de={locale === "de"} fullWidth signedIn={messaging.signedIn} preview={messaging.preview} /></div>}
      {links.map(link => <a key={link.label} href={link.href} target={link.href.startsWith("https:") ? "_blank" : undefined} rel={link.href.startsWith("https:") ? "noopener noreferrer" : undefined} className="flex min-h-12 items-center justify-center gap-2 rounded-[10px] border border-emerald-600 bg-white px-4 py-3 text-center font-semibold text-emerald-800 hover:bg-emerald-50 dark:bg-[var(--uzde-home-card,#191d23)] dark:text-emerald-300 dark:hover:bg-[#252a31]"><MarketDetailIcon name={link.icon} className={`h-5 w-5 ${link.icon === "send" ? "text-sky-500" : link.icon === "whatsapp" ? "text-green-600" : "text-emerald-700"}`} />{link.label}</a>)}
    </div>
  </section>;
}
