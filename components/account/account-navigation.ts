import {
  Bell, MapPin, MessageCircle, MessagesSquare, Settings, ShoppingBag, Route,
  type LucideIcon,
} from "lucide-react";

type AccountNavigationItem = {
  key: "messages" | "notifications" | "community" | "market" | "travel" | "city" | "profile";
  href: string;
  icon: LucideIcon;
  label: string;
  description: string;
};

type AccountNavigationGroup = {
  label: string;
  items: AccountNavigationItem[];
};

export function getAccountNavigation(locale: "uz" | "de"): AccountNavigationGroup[] {
  const de = locale === "de";
  return [
    {
      label: de ? "Austausch" : "Muloqot",
      items: [
        { key: "messages", href: "/account/messages", icon: MessageCircle,
          label: de ? "Nachrichten" : "Xabarlar",
          description: de ? "Unterhaltungen ansehen und antworten." : "Suhbatlaringizni köring va javob yozing." },
        { key: "notifications", href: "/account/notifications", icon: Bell,
          label: de ? "Benachrichtigungen" : "Bildirişnomalar",
          description: de ? "Neue Aktivitäten und Hinweise." : "Yangi faollik va xabarnomalar." },
        { key: "community", href: "/community", icon: MessagesSquare,
          label: "Community",
          description: de ? "Diskussionen entdecken und mitreden." : "Muhokamalarda qatnaşing va tajriba almaşing." },
      ],
    },
    {
      label: de ? "Meine Aktivitäten" : "Mening faoliyatim",
      items: [
        { key: "market", href: "/market/mine", icon: ShoppingBag,
          label: de ? "Meine Market-Anzeigen" : "Market e’lonlarim",
          description: de ? "Eigene Angebote verwalten." : "Marketdagi e’lonlaringizni boşqaring." },
        { key: "travel", href: "/safar/mine", icon: Route,
          label: de ? "Meine Reiseanzeigen" : "Sayohat e’lonlarim",
          description: de ? "Fahrten, Mitreise und Sendungen verwalten." : "Safar, hamroh va jönatmalaringizni boşqaring." },
        { key: "city", href: "/my-city", icon: MapPin,
          label: de ? "Meine Stadt" : "Mening şahrim",
          description: de ? "Lokale Informationen entdecken." : "Şahringizga oid ma’lumotlarni köring." },
        { key: "profile", href: "/account/profile", icon: Settings,
          label: de ? "Profil & Einstellungen" : "Profil va sozlamalar",
          description: de ? "Persönliche Daten und Interessen bearbeiten." : "Şaxsiy ma’lumotlar va qiziqişlaringizni tahrirlang." },
      ],
    },
  ];
}
