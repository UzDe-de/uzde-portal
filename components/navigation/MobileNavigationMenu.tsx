"use client";

import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import type { MouseEvent, ReactNode, RefObject } from "react";
import { Link } from "@/i18n/navigation";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import NavigationFreshnessBadge from "./NavigationFreshnessBadge";
import styles from "./MobileNavigationMenu.module.css";

type Props = {
  navigation: ReadonlyArray<{ name: string; href: string }>;
  locale: "uz" | "de";
  menuRef: RefObject<HTMLDivElement | null>;
  isActiveRoute: (href: string) => boolean;
  onNavigate: (event: MouseEvent<HTMLAnchorElement>, href: string) => void;
  onClose: () => void;
  showRebrandingBanner: boolean;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  themeIcon: ReactNode;
};

function SocialTelegramIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M21.7 3.3a1.5 1.5 0 0 0-1.55-.23L3.2 9.6a1.55 1.55 0 0 0 .06 2.91l4.09 1.34 1.58 4.87a1.55 1.55 0 0 0 2.65.55l2.3-2.54 4.25 3.12a1.55 1.55 0 0 0 2.43-.95l2.03-14.12a1.5 1.5 0 0 0-.89-1.48ZM9.67 13.1l7.86-5.34-6.55 6.37-.73 2.78-.58-3.81Z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
    >
      <rect
        x="3.5"
        y="3.5"
        width="17"
        height="17"
        rx="5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle
        cx="12"
        cy="12"
        r="4"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.35V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124Zm1.782 13.019H3.555V9h3.564v11.452Z"/>
    </svg>
  );
}

function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M21.5 6.8a3.1 3.1 0 0 0-2.2-2.2C17.3 4 12 4 12 4s-5.3 0-7.3.6a3.1 3.1 0 0 0-2.2 2.2C2 8.8 2 12 2 12s0 3.2.5 5.2a3.1 3.1 0 0 0 2.2 2.2c2 .6 7.3.6 7.3.6s5.3 0 7.3-.6a3.1 3.1 0 0 0 2.2-2.2c.5-2 .5-5.2.5-5.2s0-3.2-.5-5.2ZM10 15.5v-7l6 3.5-6 3.5Z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M13.6 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.6 1.7-1.6H17V3.8c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V10H8v3h2.6v8h3Z" />
    </svg>
  );
}

export default function MobileNavigationMenu({
  navigation,
  locale,
  menuRef,
  isActiveRoute,
  onNavigate,
  onClose,
  showRebrandingBanner,
  isDarkMode,
  onToggleTheme,
  themeIcon,
}: Props) {
  const t = useTranslations("Header");
  const isGerman = locale === "de";
  const platformsTitle = isGerman ? "UzDe Plattformen" : "UzDe. platformalari";
  const platforms = [
    { href: "/market", label: "Market", full: t("navigation.market") },
    { href: "/safar", label: isGerman ? "Reisen" : "Sayohat", full: isGerman ? "UzDe Reisen" : "UzDe Sayohat" },
    { href: "/community", label: "Community", full: "UzDe. Community" },
    { href: "/places", label: isGerman ? "Business" : "Biznes", full: t("navigation.places") },
  ] as const;

  const supportLabel = isGerman ? "UzDe unterstützen" : "Qöllab-quvvatlaş";

  return (
    <div data-uzde-mobile-overlay className={styles.overlay}>
      <div
        id="mobile-navigation"
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label={t("mobile.navigationTitle")}
        data-rebranding-banner={showRebrandingBanner ? "true" : undefined}
        className={styles.panel}
      >
        <div className={styles.content}>
          <nav aria-label={t("mobile.navigationTitle")} className={styles.mainNav}>
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={(event) => onNavigate(event, item.href)}
                aria-current={isActiveRoute(item.href) ? "page" : undefined}
                className={styles.mainLink}
              >
                <span>{item.name}</span>
                <NavigationFreshnessBadge href={item.href} />
              </Link>
            ))}
          </nav>

          <section aria-label={platformsTitle} className={styles.platforms}>
            <h2 className={styles.sectionTitle}>{platformsTitle}</h2>
            <div className={styles.platformList}>
              {platforms.map(({ href, label, full }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={onClose}
                  aria-current={isActiveRoute(href) || (href === "/safar" && isActiveRoute("/travel")) ? "page" : undefined}
                  title={full}
                  className={styles.platformLink}
                >
                  <span aria-hidden="true">{label}</span>
                  <span className="sr-only">{full}</span>
                  <NavigationFreshnessBadge href={href} />
                </Link>
              ))}
            </div>
          </section>

          <footer className={styles.footer}>
            <section aria-label={isGerman ? "Einstellungen" : "Sozlamalar"} className={styles.settings}>
              <div className={styles.preference}>
                <span>{isGerman ? "Sprache" : "Til"}</span>
                <LanguageSwitcher variant="compact" className={styles.languageSwitch} onLocaleChange={onClose} />
              </div>
              <div className={styles.preference}>
                <span>{isGerman ? "Modus" : "Rejim"}</span>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  aria-label={isDarkMode ? t("actions.lightMode") : t("actions.darkMode")}
                  className={styles.themeButton}
                >
                  {themeIcon}
                </button>
              </div>
            </section>

            <nav aria-label={isGerman ? "Soziale Netzwerke" : "Ijtimoiy tarmoqlar"} className={styles.socials}>
              {([
                { href: "https://t.me/UzDe_de", label: "Telegram", icon: SocialTelegramIcon },
                { href: "https://www.instagram.com/uzde_de", label: "Instagram", icon: InstagramIcon },
                { href: "https://www.facebook.com/uzde.dee", label: "Facebook", icon: FacebookIcon },
                { href: "https://www.linkedin.com/company/uzde", label: "LinkedIn", icon: LinkedInIcon },
                { href: "https://www.youtube.com/@UzDe-de", label: "YouTube", icon: YouTubeIcon },
              ] as const).map(({ href, label, icon: SocialIcon }) => (
                <a key={href} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className={styles.socialLink}>
                  <SocialIcon className={styles.socialIcon} />
                </a>
              ))}
              <Link href="/support" onClick={onClose} aria-label={supportLabel} title={supportLabel} className={styles.socialLink}>
                <Heart aria-hidden="true" className={styles.socialIcon} />
              </Link>
            </nav>
            <button type="button" className={styles.accessibleClose} onClick={onClose}>
              {t("accessibility.closeMobileMenu")}
            </button>
          </footer>
        </div>
      </div>
    </div>
  );
}
