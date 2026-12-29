"use client";

import styles from "./SavolDetail.module.css";
import { useEffect, useId, useRef, useState, useTransition, type KeyboardEvent } from "react";
import { Ellipsis, Pencil, Trash2 } from "lucide-react";

type Props = Readonly<{
  locale: "uz" | "de";
  label: string;
  onEdit: () => void;
  onRemove: () => Promise<{ error: string | null }>;
  removeTitle: string;
  removeDescription?: string;
  disabled?: boolean;
}>;

/** Keep the menu within the visible viewport, preferring the space below its trigger. */
export function ownerMenuPosition(trigger: Pick<DOMRect, "left" | "right" | "top" | "bottom">,
  size: Pick<DOMRect, "width" | "height">, viewport: { left: number; top: number; width: number; height: number }) {
  const edge = 8;
  const gap = 4;
  const minLeft = viewport.left + edge;
  const minTop = viewport.top + edge;
  const maxLeft = Math.max(minLeft, viewport.left + viewport.width - size.width - edge);
  const maxTop = Math.max(minTop, viewport.top + viewport.height - size.height - edge);
  const below = trigger.bottom + gap;
  const above = trigger.top - size.height - gap;
  const spaceBelow = viewport.top + viewport.height - edge - below;
  const spaceAbove = trigger.top - gap - minTop;
  const preferBelow = spaceBelow >= size.height || (spaceAbove < size.height && spaceBelow >= spaceAbove);
  return {
    left: Math.max(minLeft, Math.min(trigger.right - size.width, maxLeft)),
    top: Math.max(minTop, Math.min(preferBelow ? below : above, maxTop)),
  };
}

export default function OwnerActionDropdown({ locale, label, onEdit, onRemove, removeTitle, removeDescription, disabled = false }: Props) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [removing, startRemove] = useTransition();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const de = locale === "de";

  function closeMenu(restoreFocus = false) {
    const menu = menuRef.current;
    if (menu?.matches(":popover-open")) menu.hidePopover();
    if (restoreFocus) buttonRef.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!open) return;
    // The discussion has its own scrolling container. Close instead of leaving a floating
    // menu anchored to a message that is no longer visible.
    const closeOnMove = (event: Event) => {
      const menu = menuRef.current;
      if (event.type === "scroll" && event.target instanceof Node && menu?.contains(event.target)) return;
      if (menu?.matches(":popover-open")) menu.hidePopover();
    };
    window.addEventListener("scroll", closeOnMove, true);
    window.addEventListener("resize", closeOnMove);
    window.visualViewport?.addEventListener("resize", closeOnMove);
    window.visualViewport?.addEventListener("scroll", closeOnMove);
    return () => {
      window.removeEventListener("scroll", closeOnMove, true);
      window.removeEventListener("resize", closeOnMove);
      window.visualViewport?.removeEventListener("resize", closeOnMove);
      window.visualViewport?.removeEventListener("scroll", closeOnMove);
    };
  }, [open]);

  function showMenu(last = false) {
    const menu = menuRef.current;
    const trigger = buttonRef.current;
    if (!menu || !trigger || disabled || removing) return;
    if (!menu.matches(":popover-open")) menu.showPopover();
    const visual = window.visualViewport;
    const viewport = { left: visual?.offsetLeft ?? 0, top: visual?.offsetTop ?? 0,
      width: visual?.width ?? document.documentElement.clientWidth, height: visual?.height ?? document.documentElement.clientHeight };
    menu.style.maxWidth = `${Math.max(0, viewport.width - 16)}px`;
    menu.style.maxHeight = `${Math.max(0, viewport.height - 16)}px`;
    const position = ownerMenuPosition(trigger.getBoundingClientRect(), menu.getBoundingClientRect(), viewport);
    menu.style.left = `${position.left}px`;
    menu.style.top = `${position.top}px`;
    const items = menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]');
    items[last ? items.length - 1 : 0]?.focus({ preventScroll: true });
  }

  function handleMenuKey(event: KeyboardEvent<HTMLDivElement>) {
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'));
    const index = items.findIndex((item) => item === document.activeElement);
    const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
    if (event.key === "Escape" || event.key === "Tab") {
      if (event.key === "Escape") event.preventDefault();
      closeMenu(true);
    } else if (keys.includes(event.key)) {
      event.preventDefault();
      const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 :
        (index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      items[next]?.focus({ preventScroll: true });
    }
  }

  function askRemove() {
    closeMenu(true);
    setError(null);
    dialogRef.current?.showModal();
    cancelRef.current?.focus({ preventScroll: true });
  }

  function confirmRemove() {
    if (removing) return;
    setError(null);
    startRemove(async () => {
      try {
        const result = await onRemove();
        if (result.error) { setError(result.error); return; }
        dialogRef.current?.close();
      } catch {
        setError(de ? "Löschen fehlgeschlagen. Bitte erneut versuchen." : "Öçirişda xatolik yuz berdi. Qayta urinib köring.");
      }
    });
  }

  return (
    <div className={styles.ownerControl}>
      <button ref={buttonRef} type="button" disabled={disabled || removing} aria-label={label}
        aria-haspopup="menu" aria-expanded={open} aria-controls={`${id}-menu`} popoverTarget={`${id}-menu`}
        onClick={(event) => {
          event.preventDefault();
          if (menuRef.current?.matches(":popover-open")) closeMenu(true); else showMenu();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault(); showMenu(event.key === "ArrowUp");
          }
        }}
        className={styles.ownerTrigger}>
        <Ellipsis size={19} aria-hidden="true" />
      </button>
      <div id={`${id}-menu`} ref={menuRef} popover="auto" role="menu" aria-label={label}
        onToggle={(event) => { if (event.target === event.currentTarget) setOpen(event.newState === "open"); }}
        onKeyDown={handleMenuKey} className={styles.ownerMenu}>
        <button role="menuitem" type="button" tabIndex={-1} onClick={() => { closeMenu(true); onEdit(); }} className={styles.ownerMenuItem}>
          <Pencil size={15} aria-hidden="true" />{de ? "Bearbeiten" : "Tahrirlaş"}
        </button>
        <button role="menuitem" type="button" tabIndex={-1} onClick={askRemove} className={`${styles.ownerMenuItem} ${styles.ownerDanger}`}>
          <Trash2 size={15} aria-hidden="true" />{de ? "Löschen" : "Öçiriş"}
        </button>
      </div>
      <dialog ref={dialogRef} aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`}
        aria-busy={removing} onCancel={(event) => { if (removing) event.preventDefault(); }}
        className={styles.ownerDialog}>
        <div className={styles.ownerDialogContent}>
          <div className={styles.ownerDialogIcon}><Trash2 size={20} aria-hidden="true" /></div>
          <h2 id={`${id}-title`}>{removeTitle}</h2>
          <p id={`${id}-description`}>{removeDescription || (de ? "Diese Aktion kann nicht rückgängig gemacht werden." : "Bu amalni ortga qaytarib bölmaydi.")}</p>
          {error && <p role="alert" className={styles.ownerError}>{error}</p>}
          <div className={styles.ownerDialogActions}>
            <button type="button" ref={cancelRef} className={styles.editCancel}
              disabled={removing} onClick={() => dialogRef.current?.close()}>{de ? "Abbrechen" : "Bekor qiliş"}</button>
            <button type="button" className={styles.deleteConfirm} disabled={removing} onClick={confirmRemove}>
              {removing ? (de ? "Wird gelöscht…" : "Öçirilmoqda…") : (de ? "Löschen" : "Öçiriş")}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
