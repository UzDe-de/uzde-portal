"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";

export default function AuthModal({ children, onDismiss }: { children: ReactNode; onDismiss?: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const locale = useLocale();
  const dismiss = onDismiss ?? (() => router.back());
  const outside = useRef(false);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const previous = document.body.style.overflow;
    const previousFocus = document.activeElement;
    dialog.show();
    dialog.focus({ preventScroll: true });
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previous;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, []);
  return (
    <>
    <div aria-hidden="true" className="fixed inset-0 z-[1000] bg-black/75" onClick={dismiss} />
    <dialog ref={ref} tabIndex={-1} aria-label={locale === "de" ? "UzDe Konto" : "UzDe hisobi"}
      onCancel={(event) => { event.preventDefault(); dismiss(); }}
      onKeyDown={(event) => {
        if (event.key === "Escape") { event.preventDefault(); dismiss(); }
      }}
      onPointerDown={(event) => { outside.current = event.target === event.currentTarget; }}
      onClick={(event) => { if (outside.current && event.target === event.currentTarget) dismiss(); outside.current = false; }}
      className="auth-modal outline-none! group fixed z-[1001] inset-0 m-auto h-[100dvh] max-h-[100dvh] w-full max-w-none overflow-y-auto overscroll-contain bg-white p-0 dark:bg-neutral-900 text-neutral-900 backdrop:bg-black/75 dark:text-white lg:inset-x-0 lg:top-[calc(var(--header-height)+1rem)] lg:bottom-4 lg:m-auto lg:h-fit lg:max-h-[calc(100dvh-var(--header-height)-4rem)] lg:bg-transparent lg:dark:bg-transparent lg:w-[78vw] lg:max-w-[1240px] lg:p-0 lg:pb-2">
      {children}
      <button type="button" onClick={dismiss} aria-label={locale === "de" ? "Schließen" : "Yopiş"}
        className="fixed right-0 top-[env(safe-area-inset-top)] z-50 grid size-14 place-items-center rounded-none lg:bottom-4 lg:right-4 lg:top-auto lg:size-12 lg:rounded-lg bg-[#222] text-2xl text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">×</button>
    </dialog>
    </>
  );
}
