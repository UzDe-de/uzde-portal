"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Mail, MessageCircle, Send, Share as ShareIcon } from "lucide-react";

type Props = Readonly<{
  title: string;
  shareUrl?: string;
  shareText?: string;
  locale: "uz" | "de";
  variant?: "light" | "dark" | "install" | "editorial" | "guide" | "specialist";
  iconOnly?: boolean;
  ariaLabel?: string;
}>;

export default function ShareButton({ title, shareUrl, shareText, locale, variant = "light", iconOnly = false, ariaLabel }: Props) {
  const [showFallback, setShowFallback] = useState(false);
  const [copied, setCopied] = useState(false);
  const nativeSharePending = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!showFallback) return;
    function handleOutsidePointer(event: PointerEvent) {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) {
        setShowFallback(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setShowFallback(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", handleOutsidePointer);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointer);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [showFallback]);

  const de = locale === "de";
  const label = de ? "Teilen" : "Ulashish";
  const url = shareUrl ?? (typeof window === "undefined" ? "" : window.location.href.split("#")[0]);
  const withLink = (target: string) => `${shareText ?? title}\n${target}`;
  const buttonClass = iconOnly && variant === "specialist"
    ? "inline-flex size-[38px] shrink-0 items-center justify-center rounded-md text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:text-slate-300 dark:hover:bg-white/10"
    : iconOnly && variant === "guide"
    ? "inline-flex size-11 shrink-0 items-center justify-center text-slate-500 transition-colors hover:text-emerald-700 focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 motion-reduce:transition-none dark:text-slate-400 dark:hover:text-emerald-300"
    : iconOnly
    ? "inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 transition hover:border-emerald-500 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
    : variant === "editorial"
    ? "inline-flex min-h-11 items-center gap-6 border-b border-current pb-2 text-base font-semibold text-zinc-950 transition-opacity hover:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current dark:text-white"
    : variant === "install"
    ? "inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-500 bg-[#263047] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#34415c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
    : variant === "dark"
    ? "inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
    : "inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:border-emerald-500 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800";

  async function share() {
    // Guard synchronously: a second click must never start another native share.
    if (nativeSharePending.current) return;
    if (showFallback) {
      setShowFallback(false);
      return;
    }
    if (typeof navigator.share === "function") {
      nativeSharePending.current = true;
      try {
        const currentUrl = shareUrl ?? window.location.href.split("#")[0];
        await navigator.share(shareText ? { text: withLink(currentUrl) } : { title, url: currentUrl });
        return;
      } catch (error) {
        // Cancellation or an already active share is not a reason to open another menu.
        if ((error instanceof DOMException || error instanceof Error) &&
            (error.name === "AbortError" || error.name === "InvalidStateError")) return;
      } finally {
        nativeSharePending.current = false;
      }
    }
    setShowFallback(true);
  }

  async function copy() {
    const currentUrl = shareUrl ?? window.location.href.split("#")[0];
    const content = shareText ? withLink(currentUrl) : currentUrl;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
    } catch {
      window.prompt(shareText ? (de ? "Anzeige kopieren:" : "E’lon matnini nusxalang:") : (de ? "Link kopieren:" : "Havolani nusxalang:"), content);
    }
  }

  return (
    <div ref={containerRef} className="relative inline-flex shrink-0 items-center">
      <button ref={buttonRef} type="button" onClick={event => {
        if (event.detail > 1 && !showFallback && typeof navigator.share === "function") return;
        void share();
      }} className={buttonClass} aria-expanded={showFallback} aria-label={ariaLabel ?? (iconOnly ? (de ? "Profil teilen" : "Profilni ulashish") : label)} title={ariaLabel ?? (iconOnly ? (de ? "Profil teilen" : "Profilni ulashish") : label)}>
        {variant === "editorial" && !iconOnly ? (<> {label}<span aria-hidden="true">↗</span></>) : (<><ShareIcon size={iconOnly ? 20 : 17} aria-hidden="true" /> {!iconOnly && label}</>)}
      </button>
      {showFallback && (
        <div
          role="group"
          aria-label={de ? "Teilen über" : "Ulashish usullari"}
          className="absolute right-0 top-full z-50 mt-2 grid w-[min(19rem,calc(100vw-2rem))] grid-cols-4 gap-1 rounded-xl border border-slate-200 bg-white p-2 text-center shadow-lg dark:border-slate-700 dark:bg-slate-900"
        >
          <a
            href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(shareText ?? title)}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Telegram"
            className="flex min-w-0 flex-col items-center gap-1 rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Send size={22} className="text-sky-500" aria-hidden="true" />
            <span className="text-[11px] text-slate-700 dark:text-slate-200">Telegram</span>
          </a>

          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareText ? withLink(url) : `${title} — ${url}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            className="flex min-w-0 flex-col items-center gap-1 rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <MessageCircle size={22} className="text-green-500" aria-hidden="true" />
            <span className="text-[11px] text-slate-700 dark:text-slate-200">WhatsApp</span>
          </a>

          <a
            href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(withLink(url))}`}
            aria-label={de ? "E-Mail" : "Email"}
            className="flex min-w-0 flex-col items-center gap-1 rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Mail size={22} className="text-slate-600 dark:text-slate-300" aria-hidden="true" />
            <span className="text-[11px] text-slate-700 dark:text-slate-200">Email</span>
          </a>

          <button
            type="button"
            onClick={() => void copy()}
            aria-label={copied ? (de ? "Kopiert" : "Nusxalandi") : (shareText ? (de ? "Anzeige und Link kopieren" : "E’lon matni va havolani nusxalash") : (de ? "Link kopieren" : "Havolani nusxalash"))}
            className="flex min-w-0 flex-col items-center gap-1 rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {copied
              ? <Check size={22} className="text-emerald-600" aria-hidden="true" />
              : <Copy size={22} className="text-slate-600 dark:text-slate-300" aria-hidden="true" />}
            <span className="text-[11px] text-slate-700 dark:text-slate-200">
              {copied ? (de ? "Kopiert" : "Nusxalandi") : (de ? "Kopieren" : "Nusxalash")}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
