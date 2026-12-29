"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useSelectedLayoutSegment } from "next/navigation";
import Header from "@/components/Header";
import { usePathname } from "@/i18n/navigation";
import SavolCommunityHero from "./SavolCommunityHero";
import SavolResizeHandle from "./SavolResizeHandle";
import styles from "./SavolWorkspace.module.css";

export default function SavolWorkspaceChrome({ de, children, detail, footer }: { de: boolean; children: ReactNode; detail: ReactNode; footer: ReactNode }) {
  const pathname = usePathname();
  // The parallel discussion belongs to the feed only. A canonical detail,
  // new or edit page must not mount a retained @detail segment as well.
  const activeChildSegment = useSelectedLayoutSegment();
  const showDetailSlot = activeChildSegment === null;
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 1023px)");
    const viewport = window.visualViewport;
    let baseline = window.innerHeight;
    let raf = 0;
    let settleTimers: number[] = [];
    function update() {
      const element = frame.current;
      if (!element) return;
      if (!mobile.matches) {
        element.style.removeProperty("--qa-visible-height");
        element.style.removeProperty("--qa-visible-top");
        baseline = window.innerHeight;
        delete element.dataset.keyboardOpen;
        return;
      }
      const active = document.activeElement;
      const editing = active instanceof HTMLTextAreaElement || active instanceof HTMLInputElement && !["button", "checkbox", "radio", "file", "submit"].includes(active.type) || active instanceof HTMLElement && active.isContentEditable;
      const height = viewport?.height || window.innerHeight;
      // Safari can pan the visual viewport as well as shrink it when editing.
      // Anchor the mobile discussion to both measurements, not layout height alone.
      const keyboardOpen = (editing || element.dataset.keyboardOpen === "true") &&
        Math.max(baseline, window.innerHeight) - height > 100;
      if (!editing && !keyboardOpen) baseline = Math.max(height, window.innerHeight);
      element.style.setProperty("--qa-visible-height", `${height}px`);
      element.style.setProperty("--qa-visible-top", `${Math.max(0, viewport?.offsetTop ?? 0)}px`);
      element.dataset.keyboardOpen = String(keyboardOpen);
    }
    function schedule() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    }
    function clearSettleTimers() {
      settleTimers.forEach(timer => window.clearTimeout(timer));
      settleTimers = [];
    }
    function settle() {
      schedule();
      clearSettleTimers();
      // iOS can report intermediate viewport values while the keyboard or
      // browser toolbar animates, including after the last focus event.
      if (mobile.matches) {
        settleTimers = [100, 300, 600].map(delay => window.setTimeout(schedule, delay));
      }
    }
    update();
    window.addEventListener("resize", settle);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("orientationchange", settle);
    viewport?.addEventListener("resize", settle);
    viewport?.addEventListener("scroll", schedule);
    document.addEventListener("focusin", settle);
    document.addEventListener("focusout", settle);
    mobile.addEventListener("change", settle);
    return () => {
      cancelAnimationFrame(raf);
      clearSettleTimers();
      window.removeEventListener("resize", settle);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("orientationchange", settle);
      viewport?.removeEventListener("resize", settle);
      viewport?.removeEventListener("scroll", schedule);
      document.removeEventListener("focusin", settle);
      document.removeEventListener("focusout", settle);
      mobile.removeEventListener("change", settle);
    };
  }, []);
  // The hero already has a visible ask action. Show the mobile floating
  // shortcut only after scrolling past it, not over the first question.
  useEffect(() => {
    const element = frame.current;
    const action = element?.querySelector('[data-savol-hero-action]');
    if (!element || !action || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      element.dataset.showFab = String(!entry.isIntersecting && entry.boundingClientRect.bottom <= 66);
    }, { rootMargin: "-66px 0px 0px 0px" });
    observer.observe(action);
    return () => observer.disconnect();
  }, []);

  // Once interception is rendered, bring the discussion into view without
  // changing the feed's actual scroll position while the panel is already visible.
  useEffect(() => {
    if (!window.matchMedia("(min-width: 1024px)").matches || pathname === "/community") return;
    const element = frame.current;
    if (!element) return;
    let scrolled = false;
    function reveal() {
      const panel = element?.querySelector("[data-savol-panel]");
      if (!panel || scrolled) return;
      scrolled = true;
      const bounds = panel.getBoundingClientRect();
      const slot = panel.closest<HTMLElement>("[data-savol-resizable='discussion']");
      const stickyTop = slot ? Number.parseFloat(getComputedStyle(slot).top) : 92;
      // scrollIntoView adds the global scroll-padding AND the panel's own margin.
      // Align to the effective sticky inset instead, so the composer stays above the dock.
      if (bounds.bottom > window.innerHeight - 80 && bounds.top > stickyTop + 4) {
        window.scrollBy({ top: bounds.top - stickyTop, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      }
    }
    const observer = new MutationObserver(reveal);
    observer.observe(element, { childList: true, subtree: true });
    reveal();
    return () => observer.disconnect();
  }, [pathname]);

  // The edit route already renders the standard portal chrome.
  if (pathname.endsWith("/edit")) return <>{children}</>;

  return (
    <>
      <Header />
      <div ref={frame} className={styles.frame}>
        <div className={styles.window}>
          <div className={`uzde-hero-frame mx-auto max-w-[var(--uzde-layout-width)] ${styles.resizeContainer}`}>
          <SavolCommunityHero de={de} eager={pathname === "/community"}/>
          <div className={styles.bodyGrid} data-savol-layout>
            <div className={styles.routeContent}>{children}</div>
            {showDetailSlot && <div className={styles.detailSlot} id="savol-discussion-pane" data-savol-resizable="discussion"><SavolResizeHandle side="discussion" de={de}/>{detail}</div>}
          </div>
          </div>
        </div>
      </div>
      {footer}
    </>
  );
}
