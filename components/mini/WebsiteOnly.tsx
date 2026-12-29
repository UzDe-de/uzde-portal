"use client";

import { usePathname } from "@/i18n/navigation";
import type { ReactNode } from "react";

export default function WebsiteOnly({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/mini" || pathname.startsWith("/mini/")) return null;
  return <>{children}</>;
}
