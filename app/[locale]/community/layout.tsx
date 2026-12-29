import { Inter } from "next/font/google";
import { getLocale } from "next-intl/server";
import type { ReactNode } from "react";
import type { Viewport } from "next";
import Footer from "@/components/Footer";
import SavolWorkspaceChrome from "@/components/savol/SavolWorkspaceChrome";

const inter = Inter({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"], variable: "--font-savol-inter", display: "swap" });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1a19" },
  ],
};

export default async function Layout({ children, detail }: { children: ReactNode; detail: ReactNode }) {
  const de = (await getLocale()) === "de";
  return <div className={inter.variable}><SavolWorkspaceChrome de={de} detail={detail} footer={<Footer variant="editorial"/>}>{children}</SavolWorkspaceChrome></div>;
}
