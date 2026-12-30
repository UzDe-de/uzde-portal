"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { signOut } from "next-auth/react";
import { ArrowUpRight, LogOut } from "lucide-react";
import { getAccountNavigation } from "./account-navigation";
import styles from "./AccountEditorial.module.css";
import { Link, usePathname } from "@/i18n/navigation";

type AccountInfo = {
  displayName: string | null;
  email: string;
  avatarUrl: string | null;
};

type MenuMode = "closed" | "hover" | "manual";

type Props = {
  locale: "uz" | "de";
  compact?: boolean;
  onNavigate?: () => void;
};

function getInitials(name: string | null, email: string) {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length > 1) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return email.slice(0, 2).toUpperCase() || "ID";
}

export default function HeaderAccountMenu({
  locale,
  compact = false,
  onNavigate,
}: Props) {
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [menuMode, setMenuMode] = useState<MenuMode>("closed");
  const open = menuMode !== "closed";
  const [unreadCount, setUnreadCount] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const hoverCloseTimer = useRef<number | null>(null);
  const menuId = useId();
  const pathname = usePathname();
  const de = locale === "de";

  const cancelHoverClose = useCallback(() => {
    if (hoverCloseTimer.current !== null) {
      window.clearTimeout(hoverCloseTimer.current);
      hoverCloseTimer.current = null;
    }
  }, []);

  const closeMenu = useCallback(() => {
    cancelHoverClose();
    setMenuMode("closed");
  }, [cancelHoverClose]);

  useEffect(() => cancelHoverClose, [cancelHoverClose]);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch("/api/account/me", {
          cache: "no-store",
          credentials: "same-origin",
          signal: controller.signal,
        });
        if (!response.ok) return;
        const data = (await response.json()) as AccountInfo;
        if (!controller.signal.aborted) setAccount(data);
      } catch {
        // Keep the fallback avatar when the request fails.
      }
    }

    void load();
    return () => controller.abort();
  }, [pathname]);

  useEffect(() => {
    let disposed = false;
    let inFlight = false;
    const controller = new AbortController();

    async function refreshUnread() {
      if (disposed || inFlight || document.visibilityState !== "visible") return;
      inFlight = true;
      try {
        const response = await fetch("/api/messages/unread-count", {
          cache: "no-store",
          credentials: "same-origin",
          signal: controller.signal,
        });
        if (response.status === 401) {
          if (!disposed) setUnreadCount(0);
          return;
        }
        if (!response.ok) return;
        const data: { unreadCount?: unknown } = await response.json();
        if (!disposed && typeof data.unreadCount === "number" && Number.isFinite(data.unreadCount)) {
          setUnreadCount(Math.max(0, data.unreadCount));
        }
      } catch {
        // Keep the last known count on transient network errors.
      } finally {
        inFlight = false;
      }
    }

    function onVisible() {
      if (document.visibilityState === "visible") void refreshUnread();
    }
    void refreshUnread();
    const interval = window.setInterval(() => void refreshUnread(), 5000);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      disposed = true;
      controller.abort();
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        closeMenu();
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMenu();
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, closeMenu]);

  useEffect(() => {
    if (!confirming) return;
    cancelRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !submitting) {
        setConfirming(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [confirming, submitting]);

  const name = account?.displayName || account?.email ||
    (de ? "Mein Konto" : "Mening akkauntim");

  const avatar = (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-700 text-sm font-bold text-white ${compact ? "size-9" : "size-10"}`}>
      {account?.avatarUrl ? (
        // The URL comes from the authenticated account endpoint.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={account.avatarUrl}
          alt=""
          className="size-full object-cover"
        />
      ) : (
        getInitials(account?.displayName ?? null, account?.email ?? "")
      )}
    </span>
  );

  const groups = getAccountNavigation(locale);

  function closeAndNavigate() {
    closeMenu();
    onNavigate?.();
  }

  return (
    <>
      <div
        ref={rootRef}
        className="relative shrink-0"
        onPointerEnter={(event) => {
          if (compact || event.pointerType !== "mouse" || confirming) return;
          cancelHoverClose();
          setMenuMode((mode) => mode === "closed" ? "hover" : mode);
        }}
        onPointerLeave={(event) => {
          if (compact || event.pointerType !== "mouse") return;
          cancelHoverClose();
          hoverCloseTimer.current = window.setTimeout(() => {
            hoverCloseTimer.current = null;
            // Keep the menu available while keyboard focus is inside it.
            const focused = document.activeElement;
            if (focused && focused !== triggerRef.current && rootRef.current?.contains(focused)) return;
            setMenuMode((mode) => mode === "hover" ? "closed" : mode);
          }, 220);
        }}
        onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) closeMenu();
        }}
      >
        <button
          ref={triggerRef}
          type="button"
          aria-label={de ? "Kontomenü" : "Akkaunt menyusi"}
          aria-controls={menuId}
          aria-expanded={open}
          onClick={() => {
            cancelHoverClose();
            // The first click after hover pins the menu instead of closing it.
            setMenuMode((mode) => mode === "manual" ? "closed" : "manual");
          }}
          className={`flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
            "size-11"
          }`}
        >
          <span className={`relative inline-flex shrink-0 items-center justify-center ${compact ? "size-9" : "size-10"}`}>
            {avatar}
            {unreadCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -right-0.5 -top-0.5 size-3 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-950"
              />
            )}
          </span>
          {unreadCount > 0 && (
            <span className="sr-only">
              {de ? `${unreadCount} ungelesene Nachrichten` : `${unreadCount} ta öqilmagan xabar`}
            </span>
          )}
        </button>

        {open && (
          <div className={styles.dropdownAnchor}>
            <div id={menuId} className={styles.dropdown}>
              <Link
                href="/account"
                onClick={closeAndNavigate}
                aria-current={pathname === "/account" ? "page" : undefined}
                className={styles.dropdownIdentity}
              >
                {avatar}
                <span className={styles.dropdownIdentityText}>
                  <strong>{name}</strong>
                  {account?.email && account.email !== name && <span>{account.email}</span>}
                  <span className={styles.dropdownOverview}>
                    {de ? "Kontoübersicht" : "Boşqaruv paneli"}
                  </span>
                </span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>

              <nav aria-label={de ? "Kontobereiche" : "Akkaunt bölimlari"}>
                {groups.map((group) => (
                  <div key={group.label} className={styles.dropdownGroup}>
                    <p className={styles.dropdownGroupLabel}>{group.label}</p>
                    {group.items.map(({ key, href, icon: Icon, label }) => (
                      <Link
                        key={key}
                        href={href}
                        onClick={closeAndNavigate}
                        aria-current={pathname === href ? "page" : undefined}
                        className={styles.dropdownItem}
                      >
                        <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                        <span className={styles.dropdownItemLabel}>{label}</span>
                        {key === "messages" && unreadCount > 0 && (
                          <span
                            aria-label={de ? `${unreadCount} ungelesene Nachrichten` : `${unreadCount} ta öqilmagan xabar`}
                            className={styles.dropdownBadge}
                          >
                            {unreadCount >= 100 ? "99+" : unreadCount}
                          </span>
                        )}
                      </Link>
                    ))}
                  </div>
                ))}
              </nav>

              <div className={styles.dropdownFooter}>
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    setConfirming(true);
                  }}
                  className={styles.dropdownExit}
                >
                  <LogOut size={18} strokeWidth={1.75} aria-hidden="true" />
                  {de ? "Abmelden" : "Çiqiş"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {confirming && createPortal(
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${menuId}-signout-title`}
            className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl dark:bg-slate-900"
          >
            <h2
              id={`${menuId}-signout-title`}
              className="text-lg font-bold text-slate-950 dark:text-white"
            >
              {de ? "Wirklich abmelden?" : "Haqiqatan ham çiqmoqçimisiz?"}
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
              {de
                ? "Möchten Sie sich wirklich von Ihrem Konto abmelden?"
                : "Haqiqatan ham hisobingizdan çiqişni xohlaysizmi?"}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={async () => {
                  setSubmitting(true);
                  try {
                    await signOut({ callbackUrl: `/${locale}` });
                  } catch {
                    setSubmitting(false);
                  }
                }}
                className="min-h-11 rounded-xl bg-rose-600 px-4 font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {de ? "Ja, abmelden" : "Ha, çiqiş"}
              </button>
              <button
                ref={cancelRef}
                type="button"
                disabled={submitting}
                onClick={() => {
                  setConfirming(false);
                  triggerRef.current?.focus();
                }}
                className="min-h-11 rounded-xl border border-emerald-300 bg-emerald-50 px-4 font-semibold text-emerald-700 hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-900/50"
              >
                {de ? "Abbrechen" : "Bekor qiliş"}
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
