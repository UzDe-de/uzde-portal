"use client";

import { useLayoutEffect } from "react";

export default function NewsArticleScrollTop() {
  useLayoutEffect(() => {
    // Preserve native fragment links and text-fragment navigation.
    if (window.location.hash) return;

    // Run after the route has committed, before the next paint.
    const frame = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return null;
}
