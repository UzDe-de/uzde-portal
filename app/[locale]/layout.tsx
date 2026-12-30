import {
  NextIntlClientProvider,
  hasLocale,
} from "next-intl";
import {
  getMessages,
  setRequestLocale,
} from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import AuthQueryModal from "@/components/auth/AuthQueryModal";

import PageViewTracker from "../../components/analytics/PageViewTracker";
import CommandPalette from "../../components/CommandPalette";
import DesktopQuickNavigation from "../../components/navigation/DesktopQuickNavigation";
import NavigationFreshnessProvider from "../../components/navigation/NavigationFreshnessProvider";
import { routing } from "../../i18n/routing";

type LocaleLayoutProps = Readonly<{
  children: ReactNode;
  auth: ReactNode;
  params: Promise<{
    locale: string;
  }>;
}>;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({
    locale,
  }));
}

export default async function LocaleLayout({
  children,
  auth,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = await getMessages();

  return (
    <NextIntlClientProvider
      locale={locale}
      messages={messages}
    >
      <NavigationFreshnessProvider>
        <PageViewTracker locale={locale} />

        {children}

        <CommandPalette />
        <DesktopQuickNavigation />
        {auth}
        <Suspense fallback={null}><AuthQueryModal /></Suspense>
      </NavigationFreshnessProvider>
    </NextIntlClientProvider>
  );
}