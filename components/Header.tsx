"use client";

import Image from "next/image";
import { UserRound } from "lucide-react";

import { useLocale, useTranslations } from "next-intl";

import {

  useCallback,

  useEffect,

  useRef,

  useState,

  useSyncExternalStore,

  type MouseEvent,

  type ReactNode,

} from "react";

import { Link, usePathname } from "../i18n/navigation";

import LanguageSwitcher from "./LanguageSwitcher";
import HeaderAccountMenu from "./account/HeaderAccountMenu";
import BrandName from "./ui/BrandName";
import NavigationFreshnessBadge from "./navigation/NavigationFreshnessBadge";
import freshnessStyles from "./navigation/NavigationFreshnessBadge.module.css";
import MobileNavigationMenu from "./navigation/MobileNavigationMenu";


type NavigationItem = {

  name: string;

  href: string;

  description: string;

  icon: ReactNode;

};

type IconProps = {

  children: ReactNode;

  className?: string;

};

type HeaderAuthState =
  | "loading"
  | "guest"
  | "user"
  | "admin";

type HeaderPosition = "sticky" | "absolute" | "fixed";

function getHeaderPositionSnapshot(): HeaderPosition {
  const { userAgent, platform, maxTouchPoints } = window.navigator;
  // iPadOS can request desktop sites and identify itself as Macintosh.
  const isIPad = /iPad/.test(userAgent) || (platform === "MacIntel" && maxTouchPoints > 1);
  if (isIPad) return "sticky";

  // Preserve the established constrained iPhone/iPod WebView fallback.
  const isIOS = /iPhone|iPod/.test(userAgent);
  return isIOS && window.screen.height - window.outerHeight >= 64 ? "absolute" : "fixed";
}

function getServerHeaderPositionSnapshot(): HeaderPosition {
  return "fixed";
}

function subscribeToViewportChanges(onStoreChange: () => void) {
  window.addEventListener("resize", onStoreChange);
  window.addEventListener("orientationchange", onStoreChange);
  return () => {
    window.removeEventListener("resize", onStoreChange);
    window.removeEventListener("orientationchange", onStoreChange);
  };
}

function Icon({

  children,

  className = "h-5 w-5",

}: IconProps) {

  return (

    <svg

      aria-hidden="true"

      className={className}

      fill="none"

      stroke="currentColor"

      strokeWidth="1.8"

      viewBox="0 0 24 24"

    >

      {children}

    </svg>

  );

}

function HomeIcon() {

  return (

    <Icon>

      <path

        d="m3 10.75 9-7 9 7"

        strokeLinecap="round"

        strokeLinejoin="round"

      />

      <path

        d="M5.25 9.25V20h13.5V9.25"

        strokeLinecap="round"

        strokeLinejoin="round"

      />

      <path

        d="M9.25 20v-6.25h5.5V20"

        strokeLinecap="round"

        strokeLinejoin="round"

      />

    </Icon>

  );

}

function NewsIcon() {

  return (

    <Icon>

      <path

        d="M5 4.75h11.5A2.5 2.5 0 0 1 19 7.25V19H7.5A2.5 2.5 0 0 1 5 16.5V4.75Z"

        strokeLinecap="round"

        strokeLinejoin="round"

      />

      <path

        d="M19 9h1.25v7.75A2.25 2.25 0 0 1 18 19"

        strokeLinecap="round"

        strokeLinejoin="round"

      />

      <path

        d="M8.5 9h7M8.5 12.5h7M8.5 16h4"

        strokeLinecap="round"

        strokeLinejoin="round"

      />

    </Icon>

  );

}

function ServicesIcon() {

  return (

    <Icon>

      <path

        d="M14.25 6.25a4.5 4.5 0 0 0-5.9 5.9L3.5 17a2.12 2.12 0 0 0 3 3l4.85-4.85a4.5 4.5 0 0 0 5.9-5.9l-2.6 2.6-2.5-.5-.5-2.5 2.6-2.6Z"

        strokeLinecap="round"

        strokeLinejoin="round"

      />

    </Icon>

  );

}

function SpecialistsIcon() {

  return (

    <Icon>

      <path

        d="M8.25 11.25a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5Z"

        strokeLinecap="round"

        strokeLinejoin="round"

      />

      <path

        d="M2.75 19.25v-1.5A4.75 4.75 0 0 1 7.5 13h1.5a4.75 4.75 0 0 1 4.75 4.75v1.5"

        strokeLinecap="round"

        strokeLinejoin="round"

      />

      <path

        d="M15.5 7a2.75 2.75 0 1 1 0 5.5"

        strokeLinecap="round"

        strokeLinejoin="round"

      />

      <path

        d="M16 14h.5a4.75 4.75 0 0 1 4.75 4.75v.5"

        strokeLinecap="round"

        strokeLinejoin="round"

      />

    </Icon>

  );

}

function JobsIcon() {

  return (

    <Icon>

      <path

        d="M4 7.75h16A2.25 2.25 0 0 1 22.25 10v8A2.25 2.25 0 0 1 20 20.25H4A2.25 2.25 0 0 1 1.75 18v-8A2.25 2.25 0 0 1 4 7.75Z"

        strokeLinecap="round"

        strokeLinejoin="round"

      />

      <path

        d="M8.25 7.75V6A2.25 2.25 0 0 1 10.5 3.75h3A2.25 2.25 0 0 1 15.75 6v1.75"

        strokeLinecap="round"

        strokeLinejoin="round"

      />

      <path

        d="M1.75 12.25A22.7 22.7 0 0 0 12 14.5a22.7 22.7 0 0 0 10.25-2.25"

        strokeLinecap="round"

        strokeLinejoin="round"

      />

    </Icon>

  );

}

function TelegramIcon() {

  return (

    <Icon>

      <path

        d="m3.75 11 15.5-6.25c.7-.28 1.38.38 1.1 1.08l-5.5 14c-.25.64-1.1.74-1.5.18l-3.25-4.5-3.75 2.25.5-5.25L17 7.5"

        strokeLinecap="round"

        strokeLinejoin="round"

      />

    </Icon>

  );

}

function EventsIcon() {

  return (

    <Icon>

      <path

        d="M5 4.75h14A2.25 2.25 0 0 1 21.25 7v12A2.25 2.25 0 0 1 19 21.25H5A2.25 2.25 0 0 1 2.75 19V7A2.25 2.25 0 0 1 5 4.75Z"

        strokeLinecap="round"

        strokeLinejoin="round"

      />

      <path

        d="M7.5 2.75v4M16.5 2.75v4M2.75 9.25h18.5"

        strokeLinecap="round"

        strokeLinejoin="round"

      />

    </Icon>

  );

}

function GuideIcon() {

  return (

    <Icon>

      <path

        d="M5.25 4.75h5A2.75 2.75 0 0 1 13 7.5v11.75h-5A2.75 2.75 0 0 1 5.25 16.5V4.75Z"

        strokeLinecap="round"

        strokeLinejoin="round"

      />

      <path

        d="M18.75 4.75h-3A2.75 2.75 0 0 0 13 7.5v11.75h3A2.75 2.75 0 0 0 18.75 16.5V4.75Z"

        strokeLinecap="round"

        strokeLinejoin="round"

      />

    </Icon>

  );

}

function SearchIcon() {

  return (

    <Icon>

      <circle cx="10.75" cy="10.75" r="6.75" />

      <path d="m16 16 4.25 4.25" strokeLinecap="round" />

    </Icon>

  );

}

function SunIcon() {

  return (

    <Icon>

      <circle cx="12" cy="12" r="4" />

      <path

        d="M12 2.5v2M12 19.5v2M4.5 12h-2M21.5 12h-2M5.3 5.3 3.9 3.9M20.1 20.1l-1.4-1.4M18.7 5.3l1.4-1.4M3.9 20.1l1.4-1.4"

        strokeLinecap="round"

      />

    </Icon>

  );

}

function MoonIcon() {

  return (

    <Icon>

      <path

        d="M20.25 15.25A8.5 8.5 0 0 1 8.75 3.75 8.5 8.5 0 1 0 20.25 15.25Z"

        strokeLinecap="round"

        strokeLinejoin="round"

      />

    </Icon>

  );

}

function MenuIcon() {

  return (

    <Icon className="h-6 w-6">

      <path

        d="M4 7h16M4 12h16M4 17h16"

        strokeLinecap="round"

      />

    </Icon>

  );

}

function CloseIcon() {

  return (

    <Icon className="h-6 w-6">

      <path

        d="m5 5 14 14M19 5 5 19"

        strokeLinecap="round"

      />

    </Icon>

  );

}

function getInitialDarkMode(): boolean {

  if (typeof window === "undefined") {

    return false;

  }

  const storedTheme = window.localStorage.getItem(

    "vatandoshlar-theme",

  );

  if (storedTheme === "dark") {

    return true;

  }

  if (storedTheme === "light") {

    return false;

  }

  return window.matchMedia(

    "(prefers-color-scheme: dark)",

  ).matches;

}

export default function Header({ showRebrandingBanner = false }: { showRebrandingBanner?: boolean }) {

  const t = useTranslations("Header");

  const specialistsT = useTranslations("SpecialistsPage");

  const locale =
    useLocale() === "de"
      ? "de"
      : "uz";

  const pathname = usePathname();

  const [
    authState,
    setAuthState,
  ] = useState<HeaderAuthState>(
    "loading",
  );

  const authCopy =
    locale === "de"
      ? {
          account:
            "UzDe ID",
          myCity:
            "Meine Stadt",
          admin:
            "Admin",
          login:
            "Anmelden",
        }
      : {
          account:
            "UzDe ID",
          myCity:
            "Mening şahrim",
          admin:
            "Admin",
          login:
            "Kiriş",
        };

  const navigation: NavigationItem[] = [

    {

      name: t("navigation.home"),

      href: "/",

      description: t("navigationDescriptions.home"),

      icon: <HomeIcon />,

    },

    {

      name: t("navigation.news"),

      href: "/news",

      description: t("navigationDescriptions.news"),

      icon: <NewsIcon />,

    },

    {

      name: t("navigation.guide"),

      href: "/guide",

      description: t("navigationDescriptions.guide"),

      icon: <GuideIcon />,

    },
    {

      name: t("navigation.jobs"),

      href: "/jobs",

      description: t("navigationDescriptions.jobs"),

      icon: <JobsIcon />,

    },

    {

      name: t("navigation.services"),

      href: "/services",

      description: t("navigationDescriptions.services"),

      icon: <ServicesIcon />,

    },

    {

      name: specialistsT("results.title"),

      href: "/specialists",

      description: locale === "uz"
          ? "Germaniyadagi özbek mutaxassislarini toping"
          : "Usbekische Fachkräfte in Deutschland finden",

      icon: <SpecialistsIcon />,

    },


    {

      name: t("navigation.telegram"),

      href: "/telegram",

      description: t("navigationDescriptions.telegram"),

      icon: <TelegramIcon />,

    },

    {

      name: t("navigation.events"),

      href: "/events",

      description: t("navigationDescriptions.events"),

      icon: <EventsIcon />,

    },

  ];

  const [isMobileMenuOpen, setIsMobileMenuOpen] =

    useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const menuWasOpenRef = useRef(false);

  const [isDarkMode, setIsDarkMode] =

    useState(false);

  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    const onSearchState = (event: Event) => {
      setIsSearchOpen((event as CustomEvent<{ open: boolean }>).detail.open);
    };
    window.addEventListener("uzde-search-state", onSearchState);
    return () => window.removeEventListener("uzde-search-state", onSearchState);
  }, []);

  const [isScrolled, setIsScrolled] =

    useState(false);

  const headerPosition = useSyncExternalStore(
    subscribeToViewportChanges,
    getHeaderPositionSnapshot,
    getServerHeaderPositionSnapshot,
  );
  const useIPadStickyHeader = headerPosition === "sticky";

  const isActiveRoute = useCallback(

    (href: string) => {

      if (href === "/") {

        return pathname === "/";

      }

      return pathname.startsWith(href);

    },

    [pathname],

  );

  const openAuthModal = (event: MouseEvent<HTMLAnchorElement>) => {
    if (authState === "loading") { event.preventDefault(); return; }
    if (authState !== "guest" || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || pathname.startsWith("/id/") || pathname === "/login") return;
    event.preventDefault();
    setIsMobileMenuOpen(false);
    const url = new URL(window.location.href);
    url.searchParams.set("auth", "login");
    window.history.pushState(null, "", url);
  };

  const closeMobileMenu = useCallback(() => {

    setIsMobileMenuOpen(false);

  }, []);

  const isHomePage =

    pathname === "/" ||

    pathname === "/uz" ||

    pathname === "/de";

  const handleBrandClick = useCallback(

    (event: MouseEvent<HTMLAnchorElement>) => {

      if (!isHomePage) {

        return;

      }

      event.preventDefault();

      setIsMobileMenuOpen(false);

      window.scrollTo(0, 0);
      window.location.reload();


    },

    [isHomePage],

  );

  const handleNavigationClick = useCallback(

    (

      event: MouseEvent<HTMLAnchorElement>,

      href: string,

    ) => {

      setIsMobileMenuOpen(false);

      if (pathname !== href) {

        return;

      }

      event.preventDefault();

      window.scrollTo(0, 0);
      window.location.reload();


    },

    [pathname],

  );

  const openCommandPalette = useCallback(() => {

    setIsMobileMenuOpen(false);

    window.dispatchEvent(

      new Event("open-command-palette"),

    );

  }, []);

  const toggleMobileMenu = useCallback(() => {

    setIsMobileMenuOpen(

      (currentValue) => !currentValue,

    );

  }, []);

  const applyTheme = useCallback(

    (darkModeEnabled: boolean) => {

      document.documentElement.classList.toggle(

        "dark",

        darkModeEnabled,

      );

      document.documentElement.style.colorScheme =

        darkModeEnabled ? "dark" : "light";

    },

    [],

  );

  const toggleTheme = useCallback(() => {

    setIsDarkMode((currentMode) => {

      const nextMode = !currentMode;

      applyTheme(nextMode);

      window.localStorage.setItem(

        "vatandoshlar-theme",

        nextMode ? "dark" : "light",

      );

      return nextMode;

    });

  }, [applyTheme]);

  useEffect(() => {

    const initialDarkMode = getInitialDarkMode();

    applyTheme(initialDarkMode);

    const frameId = window.requestAnimationFrame(() => {
      setIsDarkMode(initialDarkMode);
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };

  }, [applyTheme]);

  useEffect(() => {

    const handleScroll = () => {

      setIsScrolled(window.scrollY > 16);

    };

    handleScroll();

    window.addEventListener(

      "scroll",

      handleScroll,

      {

        passive: true,

      },

    );

    return () => {

      window.removeEventListener(

        "scroll",

        handleScroll,

      );

    };

  }, []);

  useEffect(() => {

    const handleEscape = (

      event: KeyboardEvent,

    ) => {

      if (event.key === "Escape") {

        setIsMobileMenuOpen(false);

      }

    };

    window.addEventListener(

      "keydown",

      handleEscape,

    );

    return () => {

      window.removeEventListener(

        "keydown",

        handleEscape,

      );

    };

  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      if (menuWasOpenRef.current) mobileTriggerRef.current?.focus();
      menuWasOpenRef.current = false;
      return;
    }
    menuWasOpenRef.current = true;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const menu = mobileMenuRef.current;
    const focusables = () => Array.from(menu?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    ) ?? []).filter((element) => element.getClientRects().length > 0);
    focusables()[0]?.focus();
    const handleTab = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleTab);
    const desktopViewport = window.matchMedia("(min-width: 1024px)");
    const handleViewportChange = () => {
      if (desktopViewport.matches) closeMobileMenu();
    };
    desktopViewport.addEventListener("change", handleViewportChange);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleTab);
      desktopViewport.removeEventListener("change", handleViewportChange);
    };
  }, [isMobileMenuOpen, closeMobileMenu]);

  useEffect(() => {
    const controller =
      new AbortController();

    async function loadSession() {
      try {
        const response =
          await fetch(
            "/api/auth/session",
            {
              cache:
                "no-store",
              credentials:
                "same-origin",
              signal:
                controller.signal,
            },
          );

        if (!response.ok) {
          setAuthState(
            "guest",
          );
          return;
        }

        const session =
          (await response.json()) as {
            user?: {
              role?:
                | "admin"
                | "user";
            };
          };

        if (
          session.user?.role ===
          "user"
        ) {
          setAuthState(
            "user",
          );
          return;
        }

        if (
          session.user?.role ===
          "admin"
        ) {
          setAuthState(
            "admin",
          );
          return;
        }

        setAuthState(
          "guest",
        );
      } catch (error) {
        if (
          error instanceof DOMException &&
          error.name === "AbortError"
        ) {
          return;
        }

        setAuthState(
          "guest",
        );
      }
    }

    void loadSession();

    return () => {
      controller.abort();
    };
  }, [pathname]);

  return (

    <>

      {/* Zero-height sticky anchor keeps the existing page padding unchanged. */}
      <div
        data-uzde-ipad-sticky={useIPadStickyHeader ? "true" : undefined}
        className={useIPadStickyHeader ? "sticky top-0 z-50 h-0 w-full" : "contents"}
      >
      <header

        data-uzde-ipad-header

        className={`

          ${useIPadStickyHeader ? "relative" : headerPosition}

          inset-x-0 top-0 z-50

          border-b

          transition-[box-shadow]

          duration-300



          ${

            isScrolled

              ? "border-slate-200/90 bg-white/80 shadow-[0_12px_40px_-24px_rgba(15,23,42,0.35)] backdrop-blur-2xl dark:border-[#30343A] dark:bg-[#111419]/95"

              : "border-slate-200/80 bg-white/90 shadow-[0_1px_20px_rgba(15,23,42,0.04)] backdrop-blur-xl dark:border-[#30343A] dark:bg-[#111419]"

          }

        `}

      >



        {showRebrandingBanner && (
          <div className="flex h-8 items-center justify-center gap-2 overflow-hidden border-b border-zinc-200 bg-[#38332E] px-3 text-center text-[11px] font-medium text-[#FFFFFF] sm:text-xs dark:border-zinc-800 dark:bg-[#302C29] dark:text-[#F5F1EC]">
            <span className="shrink-0 sm:hidden">{locale === "de" ? "Vatandoshlar.de heißt jetzt UzDe!" : "Vatandoshlar.de endi UzDe!"}</span>
            <span className="hidden truncate sm:inline">{locale === "de" ? "Vatandoshlar.de heißt jetzt UzDe! Neuer Name, neues Logo – unsere Mission bleibt." : "Vatandoshlar.de endi UzDe! Yangi nom, yangi logo — maqsadimiz o‘zgarmadi."}</span>
            <Link href="/news/vatandoshlar-de-endi-uzde" className="shrink-0 font-semibold underline underline-offset-2 hover:text-zinc-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:hover:text-zinc-300 dark:focus-visible:outline-white">
              {locale === "de" ? "Mehr →" : "Batafsil →"}
            </Link>
          </div>
        )}

        <div

          data-uzde-ipad-inner

          className={`

            ${freshnessStyles.headerInner} mx-auto flex w-full max-w-[var(--uzde-layout-width)] min-[1280px]:grid min-[1280px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]

            relative items-center gap-2 px-3 min-[390px]:px-4 min-[1440px]:gap-3

            transition-[height] duration-300

            sm:px-6 min-[1360px]:px-5

            xl:px-8 2xl:px-10 min-[1920px]:px-[clamp(16px,3.3vw,112px)]!

            ${isScrolled ? "h-16" : "h-20"} max-[1023px]:!h-[66px]

          `}

        >

            <button

              type="button"

              onClick={toggleMobileMenu}

              ref={mobileTriggerRef}
              aria-controls="mobile-navigation"

              aria-expanded={isMobileMenuOpen}

              aria-label={

                isMobileMenuOpen

                  ? t("accessibility.closeMenu")

                  : t("accessibility.openMenu")

              }

              className={`min-[1024px]:hidden

                flex items-center justify-center

                rounded-md

                text-slate-900 hover:bg-slate-900/5 active:bg-slate-900/10


                transition-all duration-300

                active:scale-95

                focus-visible:outline-none

                focus-visible:ring-2

                focus-visible:ring-emerald-500

                focus-visible:ring-offset-2

                dark:hover:bg-white/10 dark:active:bg-white/15

                dark:text-slate-100

                dark:focus-visible:ring-offset-slate-950

                relative h-10 w-9 shrink-0 before:absolute before:left-1/2 before:top-1/2 before:h-11 before:w-11 before:-translate-x-1/2 before:-translate-y-1/2 [&_svg]:h-[21px] [&_svg]:w-[21px]

              `}

            >

              {isMobileMenuOpen ? (

                <CloseIcon />

              ) : (

                <MenuIcon />

              )}

            </button>


          <Link

            href="/"

            onClick={handleBrandClick}

            aria-label={t("accessibility.homeLink")}

            className={`group ml-0 min-w-0 shrink-0 items-center gap-1 lg:ml-4 min-[1920px]:ml-0! min-[1024px]:max-[1279px]:mr-6 min-[1280px]:mr-5 min-[1440px]:mr-7 ${isSearchOpen ? "hidden min-[1024px]:flex" : "flex"}`}

          >

            <span

              className="

                relative flex shrink-0 items-center justify-center
                rounded-[8px] border border-slate-950 bg-slate-950 p-[1.5px] min-[1024px]:p-0.5
                dark:border-transparent dark:bg-transparent
                transition-all duration-300

                group-hover:-translate-y-0.5

              "

            >

              <Image

                src="/images/brand/uzde/uzde-logo-original-transparent.webp"

                alt=""

                aria-hidden="true"

                width={30}

                height={27}

                priority

                className="!h-[19px] !w-[21px] object-contain min-[1024px]:!h-[27px] min-[1024px]:!w-[30px]"

              />

            </span>

            <span className="min-w-0 overflow-hidden">

              <span

                className={`

                  block font-extrabold tracking-tight

                  text-slate-950

                  transition-[font-size] duration-300

                  dark:text-white

                  ${

                    isScrolled

                      ? "text-[17px] min-[1024px]:text-base xl:text-[22px]"

                      : "text-[17px] min-[1024px]:text-base xl:text-[24px]"

                  }

                `}

              >

                <BrandName withDot />

              </span>

              <span

                className={`

                  hidden overflow-hidden

                  text-[10px] font-semibold

                  2xl:hidden

                  uppercase tracking-[0.16em]

                  text-slate-400

                  transition-all duration-300

                  ${

                    isScrolled

                      ? "max-h-0 opacity-0"

                      : "max-h-4 opacity-100"

                  }

                `}

              >

                {t("brand.subtitle")}

              </span>

            </span>

          </Link>

          <nav

            data-uzde-ipad-nav
            data-freshness-visible={!isSearchOpen ? "true" : undefined}

            aria-label={t("accessibility.mainNavigation")}

            className={`${freshnessStyles.headerNav} ${isSearchOpen ? "hidden" : "hidden min-[1024px]:flex"} min-w-0 shrink items-center gap-1 min-[1024px]:max-[1279px]:ml-auto min-[1024px]:max-[1279px]:gap-2 min-[1280px]:justify-self-center min-[1280px]:gap-2 min-[1440px]:gap-4 min-[1600px]:gap-6 min-[1920px]:gap-7 min-[1600px]:mr-0`}

          >

            {navigation.filter((item) => item.href !== "/").map((item) => {

              const isActive = isActiveRoute(

                item.href,

              );

              return (

                <Link

                  key={item.href}

                  href={item.href}

                  onClick={(event) =>

                    handleNavigationClick(

                      event,

                      item.href,

                    )

                  }

                  aria-current={

                    isActive ? "page" : undefined

                  }

                  className={`${freshnessStyles.headerLink} relative inline-flex shrink-0 items-center gap-[5px] whitespace-nowrap px-0.5 py-2 text-[12px] font-medium transition-colors min-[1024px]:text-sm min-[1600px]:text-[15px] ${isActive ? "text-slate-950 dark:text-white" : "text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"} focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-900 dark:focus-visible:outline-white`}

                >

                  {item.name}
                  <NavigationFreshnessBadge href={item.href} />

                </Link>

              );

            })}

          </nav>

          <div data-uzde-desktop-actions className={`${freshnessStyles.headerActions} ml-auto hidden min-w-0 items-center gap-3 min-[1024px]:max-[1279px]:ml-2 min-[1280px]:col-start-3 min-[1280px]:justify-self-end min-[1280px]:w-full min-[1024px]:flex min-[1600px]:gap-3 ${isSearchOpen ? "flex-1" : "shrink"}`}>

            {isSearchOpen ? (
              <div data-uzde-search-slot="desktop" className="flex h-10 min-w-0 flex-1 items-center" />
            ) : (
            <button

              type="button"

              onClick={openCommandPalette}

              aria-label={t("accessibility.openSearch")}

              aria-keyshortcuts="Meta+K Control+K"

              className="flex h-10 min-w-0 w-9 min-[1024px]:max-[1279px]:w-[clamp(100px,11vw,140px)] shrink-0 items-center gap-2 rounded-md bg-zinc-100 px-2 text-sm text-zinc-500 transition-colors hover:bg-zinc-200 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 min-[1280px]:w-[clamp(100px,13vw,320px)] min-[1280px]:flex-[1_1_0%] min-[1280px]:min-w-0 dark:bg-[#191C21] dark:text-zinc-300 dark:hover:bg-[#252A30] dark:hover:text-white"

            >

              <span className="flex shrink-0 items-center justify-center">

                <SearchIcon />

              </span>

              <span className="hidden truncate text-left min-[1024px]:block">{t("actions.search")}</span>

            </button>
            )}

            <LanguageSwitcher variant="compact" />

            <button

              type="button"

              onClick={toggleTheme}

              aria-label={

                isDarkMode

                  ? t("accessibility.enableLightMode")

                  : t("accessibility.enableDarkMode")

              }

              className={`

                flex items-center justify-center

                border-0

                bg-transparent text-slate-600

                transition-all duration-300





                hover:text-emerald-600

                focus-visible:outline-none

                focus-visible:ring-2

                focus-visible:ring-emerald-500

                focus-visible:ring-offset-2

                dark:border-0

                dark:bg-transparent

                dark:text-slate-300





                dark:hover:text-emerald-400

                dark:focus-visible:ring-offset-slate-950

                ${

                  "h-11 w-11"

                }

              `}

            >

              {isDarkMode ? (

                <SunIcon />

              ) : (

                <MoonIcon />

              )}

            </button>

            {authState === "user" ? (
              <HeaderAccountMenu locale={locale} />
            ) : authState === "loading" ? (
              <span aria-hidden="true" className="flex h-10 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-md px-3 text-sm font-semibold tracking-[0.02em] text-slate-900 transition-colors hover:text-emerald-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current min-[1600px]:px-5 dark:text-slate-100 dark:hover:text-emerald-400"><UserRound aria-hidden="true" className="size-[18px] shrink-0" />{authCopy.login}</span>
            ) : (
              <Link
                href={
                  authState === "admin"
                    ? "/admin"
                    : "/id/login"
                }
                onClick={openAuthModal}
                className="flex h-10 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-md px-3 text-sm font-semibold tracking-[0.02em] text-slate-900 transition-colors hover:text-emerald-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current min-[1600px]:px-5 dark:text-slate-100 dark:hover:text-emerald-400"
              >
                <UserRound aria-hidden="true" className="size-[18px] shrink-0" />
                {
                  authState === "admin"
                    ? authCopy.admin
                    : authCopy.login
                }
              </Link>
            )}

          </div>

          <div data-uzde-mobile-actions className="ml-auto flex min-w-0 flex-1 items-center gap-2 min-[1024px]:hidden">
            {isSearchOpen ? (
              <div data-uzde-search-slot="mobile" className="flex h-10 min-w-0 flex-1 items-center" />
            ) : (
            <button
              type="button"
              onClick={openCommandPalette}
              aria-label={t("accessibility.openSearch")}
              aria-keyshortcuts="Meta+K Control+K"
              className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-[13px] bg-zinc-100 px-3 text-left text-sm text-zinc-500 transition-colors hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            >
              <span className="shrink-0"><SearchIcon /></span>
              <span className="min-w-0 truncate text-[13px]">{t("actions.search")}</span>
            </button>
            )}
            {authState === "user" ? (
              <div className="flex size-10 shrink-0 items-center justify-center">
                <HeaderAccountMenu locale={locale} compact onNavigate={closeMobileMenu} />
              </div>
            ) : (
              <Link
                href={authState === "admin" ? "/admin" : "/id/login"}
                aria-disabled={authState === "loading" || undefined}
                onClick={openAuthModal}
                aria-label={authState === "admin" ? authCopy.admin : authCopy.login}
                className="flex size-10 shrink-0 items-center justify-center text-slate-900 dark:text-slate-100"
              >
                <UserRound aria-hidden="true" className="h-[22px] w-[22px]" />
              </Link>
            )}
          </div>

        </div>

      </header>
      </div>

      {isMobileMenuOpen && (
        <MobileNavigationMenu
          navigation={navigation}
          locale={locale}
          menuRef={mobileMenuRef}
          isActiveRoute={isActiveRoute}
          onNavigate={handleNavigationClick}
          onClose={closeMobileMenu}
          showRebrandingBanner={showRebrandingBanner}
          isDarkMode={isDarkMode}
          onToggleTheme={toggleTheme}
          themeIcon={isDarkMode ? <SunIcon /> : <MoonIcon />}
        />
      )}

    </>

  );

}
