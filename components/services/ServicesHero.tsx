"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useServicesCategory } from "./ServicesCategoryContext";

type Slide = Readonly<{ id: string; title: string; summary: string; image: string }>;
type Props = Readonly<{ locale: "uz" | "de"; slides: ReadonlyArray<Slide> }>;

const INTERVAL_MS = 5000;
const MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeMotion(callback: () => void) {
  const query = window.matchMedia(MOTION_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function getReducedMotion() {
  return window.matchMedia(MOTION_QUERY).matches;
}

function getServerReducedMotion() {
  return true;
}

export default function ServicesHero({ locale, slides }: Props) {
  const uz = locale === "uz";
  const { heroCategory, setHeroCategory, playOverride, setPlayOverride, selectCategory } = useServicesCategory();
  const activeIndex = Math.max(0, slides.findIndex((slide) => slide.id === heroCategory));
  const active = slides[activeIndex];
  const reducedMotion = useSyncExternalStore(subscribeMotion, getReducedMotion, getServerReducedMotion);
  const playing = playOverride ?? !reducedMotion;
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(true);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = heroRef.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.1 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || focused || !visible || slides.length < 2) return;
    let timer: number | undefined;
    function schedule() {
      window.clearTimeout(timer);
      if (!document.hidden) {
        timer = window.setTimeout(() => {
          setHeroCategory(slides[(activeIndex + 1) % slides.length].id);
        }, INTERVAL_MS);
      }
    }
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [activeIndex, focused, playing, setHeroCategory, slides, visible]);

  if (!active) return null;

  function move(direction: number) {
    setPlayOverride(false);
    setHeroCategory(slides[(activeIndex + direction + slides.length) % slides.length].id);
  }

  const controlClass = "inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-zinc-400/60 text-zinc-800 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:text-white dark:hover:bg-zinc-800 sm:border-white/50 sm:text-white sm:hover:bg-white/15 sm:focus-visible:outline-white sm:dark:hover:bg-white/15";

  return (
    <section aria-labelledby="featured-title" className="px-[clamp(16px,3.3vw,112px)] pb-5 pt-10 sm:pb-6 sm:pt-14 lg:px-6 lg:pt-6">
      <div className="uzde-hero-frame mx-auto max-w-[var(--uzde-layout-width)]">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold uppercase tracking-[0.18em] lg:mb-4"><span className="text-teal-700 dark:text-teal-300">UZDE / {uz ? "XIZMATLAR" : "DIENSTLEISTUNGEN"}</span></div>
        <div
          ref={heroRef}
          className="relative isolate flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 sm:min-h-[610px] sm:justify-end sm:bg-zinc-900 lg:min-h-0 lg:aspect-[2/1] lg:[container-type:inline-size]"
          onFocusCapture={(event) => setFocused(event.target.matches(":focus-visible"))}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
          }}
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden sm:absolute sm:inset-0 sm:-z-20 sm:aspect-auto">
            {slides.map((slide, index) => (
              <Image key={slide.id} src={slide.image} alt="" fill priority={index === 0} sizes="(min-width: 1024px) and (min-aspect-ratio: 9/4) min(2560px, 150svh, calc(100vw - 48px)), (min-width: 1024px) min(2560px, calc(100vw - 48px)), (max-width: 639px) 100vw, 94vw" className={`object-cover object-right sm:object-center lg:object-contain motion-safe:transition-opacity motion-safe:duration-300 ${index === activeIndex ? "opacity-100" : "opacity-0"}`} />
            ))}
            {slides.length > 1 && (
              <button
                type="button"
                className="absolute inset-0 z-10 bg-transparent focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white sm:hidden"
                aria-label={playing ? (uz ? "Rasmlar almaşuvini töxtatiş" : "Bildwechsel pausieren") : (uz ? "Rasmlar almaşuvini davom ettiriş" : "Bildwechsel fortsetzen")}
                onClick={() => { setPlayOverride(!playing); if (!playing) setFocused(false); }}
              />
            )}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 hidden sm:block"
            style={{ background: "linear-gradient(to top, rgba(0,0,0,.78) 0%, rgba(0,0,0,.46) 26%, transparent 65%), linear-gradient(to right, rgba(0,0,0,.34) 0%, rgba(0,0,0,.08) 50%, transparent 80%)" }}
          />
          <div className="relative z-10 px-5 pb-5 pt-5 text-zinc-950 dark:text-white sm:p-12 sm:text-white sm:[text-shadow:0_1px_8px_rgba(0,0,0,0.35)] lg:p-[clamp(1.75rem,3.8cqw,4rem)]">
            <div aria-live={playing && !focused ? "off" : "polite"} aria-atomic="true">
              <h1 id="featured-title" className="max-w-6xl break-words text-[clamp(1.65rem,7vw,2.15rem)] font-semibold leading-[1.12] tracking-[-0.045em] sm:text-[clamp(2.5rem,4.8vw,5.2rem)] lg:text-[clamp(2rem,4.6cqw,5.2rem)] sm:leading-[1.05] sm:tracking-[-0.055em]">{active.title}</h1>
              <p className="mt-3 max-w-[58ch] text-sm leading-6 text-zinc-600 dark:text-zinc-300 sm:mt-6 sm:text-lg sm:leading-7 sm:text-zinc-100">{active.summary}</p>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 sm:mt-8">
              <a href="#services-catalog" onClick={() => selectCategory(active.id)} className="inline-flex min-h-11 items-center gap-5 border-b border-teal-700 text-sm font-semibold text-teal-800 hover:text-teal-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 dark:border-teal-300 dark:text-teal-300 sm:min-h-12 sm:border-teal-200 sm:text-white sm:hover:text-teal-200 sm:focus-visible:outline-white">{uz ? "Batafsil" : "Mehr erfahren"} <span aria-hidden="true">↗</span></a>
              {slides.length > 1 && (
                <div className="hidden items-center gap-1.5 sm:flex" role="group" aria-label={uz ? "Xizmatlarni almaştiriş" : "Dienstleistungen wechseln"}>
                  <span className="mr-1 text-xs tabular-nums text-zinc-600 dark:text-zinc-300 sm:text-white">{activeIndex + 1} / {slides.length}</span>
                  <button type="button" className={controlClass} onClick={() => move(-1)} aria-label={uz ? "Oldingi" : "Zurück"}><ChevronLeft size={18} aria-hidden="true" /></button>
                  <button type="button" className={controlClass} onClick={() => { setPlayOverride(!playing); if (!playing) setFocused(false); }} aria-label={playing ? (uz ? "Töxtatiş" : "Pausieren") : (uz ? "Davom ettiriş" : "Fortsetzen")}>{playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}</button>
                  <button type="button" className={controlClass} onClick={() => move(1)} aria-label={uz ? "Keyingi" : "Weiter"}><ChevronRight size={18} aria-hidden="true" /></button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
