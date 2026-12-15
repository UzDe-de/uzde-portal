import TelegramTalks from "@/components/mini/TelegramTalks";
import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
export const metadata: Metadata = { title: "UzDe Mini App", robots: { index: false, follow: false } };
export default async function MiniPage() { return <TelegramTalks de={(await getLocale()) === "de"} />; }
