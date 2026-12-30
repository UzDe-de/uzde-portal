"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  FRESHNESS_REFRESH_MS,
  parseFreshnessSections,
  type FreshnessSection,
} from "@/lib/navigation/freshness";

const FreshnessContext = createContext<ReadonlySet<FreshnessSection>>(new Set());

export function useNavigationFreshness() {
  return useContext(FreshnessContext);
}

export default function NavigationFreshnessProvider({ children }: { children: ReactNode }) {
  const [sections, setSections] = useState<ReadonlySet<FreshnessSection>>(() => new Set());

  useEffect(() => {
    let active = true;
    let inFlight = false;
    let lastAttempt = 0;
    const controller = new AbortController();

    async function refresh() {
      if (!active || inFlight || document.visibilityState === "hidden" ||
          Date.now() - lastAttempt < FRESHNESS_REFRESH_MS) return;
      lastAttempt = Date.now();
      inFlight = true;
      try {
        const response = await fetch("/api/navigation/freshness", { signal: controller.signal });
        if (!response.ok) throw new Error("Navigation freshness unavailable");
        const data: { sections?: unknown } = await response.json();
        if (active) setSections(new Set(parseFreshnessSections(data.sections)));
      } catch {
        // Navigation remains usable and no stale or invented badge is displayed.
        if (active) setSections(new Set());
      } finally {
        inFlight = false;
      }
    }

    void refresh();
    const timer = window.setInterval(refresh, FRESHNESS_REFRESH_MS);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  return <FreshnessContext.Provider value={sections}>{children}</FreshnessContext.Provider>;
}
