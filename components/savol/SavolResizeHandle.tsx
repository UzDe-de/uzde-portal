"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import styles from "./SavolWorkspace.module.css";

type Side = "topics" | "discussion";
type Range = { min: number; max: number; now: number };

function measure(side: Side, layout: HTMLElement, pane: HTMLElement): Range {
    const css = getComputedStyle(layout);
    const num = (key: string, fallback: number) => Number.parseFloat(css.getPropertyValue(key)) || fallback;
    const now = Math.round(pane.getBoundingClientRect().width);
    if (side === "topics") return { min: num("--qa-sidebar-min", 168), max: num("--qa-sidebar-max", 300), now };
    const topics = layout.querySelector<HTMLElement>('[data-savol-resizable="topics"]')?.getBoundingClientRect().width || 0;
    const min = num("--qa-panel-min", 320);
    const available = layout.clientWidth - topics - num("--qa-workspace-gap", 20) * (topics ? 2 : 1) - num("--qa-feed-min", 360);
    return { min, max: Math.max(min, Math.min(num("--qa-panel-max", 960), Math.floor(available))), now };
  }

export default function SavolResizeHandle({ side, de }: { side: Side; de: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ pointerId: number; x: number; width: number } | null>(null);
  const [range, setRange] = useState<Range>({ min: 0, max: 100, now: 0 });
  const property = side === "topics" ? "--qa-sidebar-preferred" : "--qa-panel-preferred";
  const storageKey = `uzde.community.${side}-width.v1`;
  const paneId = side === "topics" ? "savol-topics-pane" : "savol-discussion-pane";
  const label = side === "topics"
    ? (de ? "Breite der Themen ändern" : "Mavzular paneli kengligini o‘zgartirish")
    : (de ? "Breite der Diskussion ändern" : "Muhokama paneli kengligini o‘zgartirish");
  const hint = de ? "Ziehen oder Pfeiltasten verwenden; Doppelklick setzt zurück." : "Torting yoki strelka tugmalaridan foydalaning; ikki marta bosish tiklaydi.";

  function elements() {
    const handle = ref.current;
    const layout = handle?.closest<HTMLElement>("[data-savol-layout]");
    const pane = handle?.closest<HTMLElement>("[data-savol-resizable]");
    return layout && pane ? { layout, pane } : null;
  }


  useEffect(() => {
    const handle = ref.current;
    const layout = handle?.closest<HTMLElement>("[data-savol-layout]");
    const pane = handle?.closest<HTMLElement>("[data-savol-resizable]");
    if (!layout || !pane) return;
    try {
      const saved = Number(localStorage.getItem(storageKey));
      if (Number.isFinite(saved) && saved > 0) layout.style.setProperty(property, `${saved}px`);
    } catch { /* Storage is optional. */ }
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (!pane.getClientRects().length) return;
        const next = measure(side, layout, pane);
        setRange(previous => previous.min === next.min && previous.max === next.max && previous.now === next.now ? previous : next);
      });
    };
    const observer = new ResizeObserver(update);
    observer.observe(layout);
    observer.observe(pane);
    const topics = layout.querySelector<HTMLElement>('[data-savol-resizable="topics"]');
    if (topics && topics !== pane) observer.observe(topics);
    update();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
      delete layout.dataset.resizing;
    };
  }, [side, property, storageKey]);

  function resize(value: number, persist = false) {
    const el = elements();
    if (!el) return;
    const { min, max } = measure(side, el.layout, el.pane);
    const width = Math.round(Math.max(min, Math.min(max, value)));
    el.layout.style.setProperty(property, `${width}px`);
    setRange({ min, max, now: width });
    if (persist) {
      try { localStorage.setItem(storageKey, String(width)); } catch { /* Optional. */ }
    }
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointerId !== event.pointerId) return;
    const el = elements();
    drag.current = null;
    delete event.currentTarget.dataset.dragging;
    if (el) {
      delete el.layout.dataset.resizing;
      if (el.pane.getClientRects().length) {
        try { localStorage.setItem(storageKey, String(Math.round(el.pane.getBoundingClientRect().width))); } catch { /* Optional. */ }
      }
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  function keyboard(event: KeyboardEvent<HTMLDivElement>) {
    const el = elements();
    if (!el) return;
    const current = measure(side, el.layout, el.pane);
    const direction = side === "topics" ? 1 : -1;
    const value = event.key === "ArrowLeft" ? current.now - 24 * direction
      : event.key === "ArrowRight" ? current.now + 24 * direction
      : event.key === "Home" ? current.min : event.key === "End" ? current.max : null;
    if (value === null) return;
    event.preventDefault();
    resize(value, true);
  }

  return <div
    ref={ref}
    className={styles.splitter}
    data-savol-resize={side}
    role="separator"
    tabIndex={0}
    aria-label={label}
    aria-orientation="vertical"
    aria-controls={paneId}
    aria-valuemin={range.min}
    aria-valuemax={range.max}
    aria-valuenow={Math.max(range.min, Math.min(range.max, range.now))}
    aria-valuetext={`${range.now} px`}
    title={hint}
    onPointerDown={event => {
      if (event.button !== 0 || !event.isPrimary) return;
      const el = elements();
      if (!el) return;
      event.preventDefault();
      event.currentTarget.focus({ preventScroll: true });
      drag.current = { pointerId: event.pointerId, x: event.clientX, width: el.pane.getBoundingClientRect().width };
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.dragging = "true";
      el.layout.dataset.resizing = "true";
    }}
    onPointerMove={event => {
      const start = drag.current;
      if (start?.pointerId !== event.pointerId) return;
      resize(start.width + (event.clientX - start.x) * (side === "topics" ? 1 : -1));
    }}
    onPointerUp={finish}
    onPointerCancel={finish}
    onLostPointerCapture={finish}
    onKeyDown={keyboard}
    onDoubleClick={() => {
      elements()?.layout.style.removeProperty(property);
      try { localStorage.removeItem(storageKey); } catch { /* Optional. */ }
    }}
  />;
}
