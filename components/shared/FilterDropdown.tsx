"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

type FilterOption<T extends string> = Readonly<{ value: T; label: string }>;

export default function FilterDropdown<T extends string>({ id, label, value, options, onChange, compact = false, disabled = false, variant = "filter" }: {
  compact?: boolean;
  disabled?: boolean;
  variant?: "filter" | "form";
  id: string;
  label: string;
  value: T;
  options: ReadonlyArray<FilterOption<T>>;
  onChange: (value: T) => void;
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [popupStyle, setPopupStyle] = useState<CSSProperties>();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));
  const selected = options[selectedIndex];
  const listId = `${id}-listbox`;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const focusOption = (index: number) => {
    requestAnimationFrame(() => {
      const option = optionRefs.current[index];
      if (!option) return;
      if (variant !== "form") {
        option.focus();
        return;
      }
      option.focus({ preventScroll: true });
      const list = listRef.current;
      if (!list) return;
      const itemRect = option.getBoundingClientRect();
      const listRect = list.getBoundingClientRect();
      if (itemRect.top < listRect.top) list.scrollTop += itemRect.top - listRect.top;
      else if (itemRect.bottom > listRect.bottom) list.scrollTop += itemRect.bottom - listRect.bottom;
    });
  };
  const focusIndex = (index: number) => {
    if (!options.length) return;
    const next = (index + options.length) % options.length;
    setActiveIndex(next);
    focusOption(next);
  };
  const openAt = (index: number) => {
    if (disabled || !options.length) return;
    if (variant === "form" && rootRef.current) {
      const rect = rootRef.current.getBoundingClientRect();
      const viewport = window.visualViewport;
      const viewportTop = viewport?.offsetTop ?? 0;
      const viewportBottom = viewportTop + (viewport?.height ?? window.innerHeight);
      const above = rect.top - Math.max(viewportTop, 76) - 8;
      const below = viewportBottom - rect.bottom - 12;
      const desired = Math.min(288, options.length * 44 + 12);
      const flip = below < desired && above > below;
      setPopupStyle({
        ...(flip ? { top: "auto", bottom: "calc(100% + 8px)", marginTop: 0 } : {}),
        maxHeight: Math.min(288, Math.max(80, flip ? above : below)),
      });
    }
    setActiveIndex(index);
    setOpen(true);
    focusOption(index);
  };
  const select = (option: FilterOption<T>) => {
    onChange(option.value);
    setOpen(false);
    requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: variant === "form" }));
  };

  return (
    <div
      className="relative min-w-0"
      ref={rootRef}
      onBlur={variant === "form" ? (event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      } : undefined}
    >
      <span id={`${id}-label`} className={compact ? "sr-only" : "mb-2 block text-xs font-semibold text-zinc-600 dark:text-zinc-300"}>{label}</span>
      <button
        id={id}
        ref={triggerRef}
        type="button"
        disabled={disabled || options.length === 0}
        aria-haspopup="listbox"
        aria-expanded={open && !disabled}
        aria-controls={open && !disabled ? listId : undefined}
        aria-labelledby={`${id}-label ${id}`}
        onClick={() => open ? setOpen(false) : openAt(selectedIndex)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            openAt(event.key === "ArrowDown" ? selectedIndex : options.length - 1);
          } else if (event.key === "Escape" && open) {
            event.preventDefault();
            setOpen(false);
          }
        }}
        className="flex h-11 w-full items-center justify-between gap-3 rounded-lg bg-white px-3.5 text-left text-sm font-medium text-zinc-800 outline-none transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 dark:bg-white/10 dark:text-zinc-100 dark:hover:bg-white/15"
      >
        <span className="truncate">{selected?.label ?? label}</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={`size-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}><path d="m7 10 5 5 5-5" /></svg>
      </button>
      {open && !disabled && (
        <div
          id={listId}
          ref={listRef}
          style={variant === "form" ? popupStyle : undefined}
          role="listbox"
          aria-labelledby={`${id}-label`}
          className="absolute left-0 top-full z-50 mt-2 max-h-72 w-full min-w-[min(17rem,calc(100vw-3rem))] overflow-y-auto rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg dark:border-white/15 dark:bg-[var(--uzde-page-bg)]"
          onKeyDown={(event) => {
            if (event.key === "Escape" || event.key === "Tab") {
              setOpen(false);
              if (event.key === "Escape") { event.preventDefault(); triggerRef.current?.focus({ preventScroll: variant === "form" }); }
              else if (variant === "form") triggerRef.current?.focus({ preventScroll: true });
            } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              focusIndex(activeIndex + (event.key === "ArrowDown" ? 1 : -1));
            } else if (event.key === "Home" || event.key === "End") {
              event.preventDefault();
              focusIndex(event.key === "Home" ? 0 : options.length - 1);
            }
          }}
        >
          {options.map((option, index) => (
            <button
              key={option.value}
              ref={(element) => { optionRefs.current[index] = element; }}
              type="button"
              role="option"
              aria-selected={option.value === value}
              tabIndex={index === activeIndex ? 0 : -1}
              onFocus={() => setActiveIndex(index)}
              onClick={() => select(option)}
              className={`flex min-h-10 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm outline-none transition-colors hover:bg-zinc-100 focus-visible:bg-zinc-100 dark:text-zinc-100 dark:hover:bg-white/10 dark:focus-visible:bg-white/10 ${option.value === value ? "font-medium text-zinc-900 dark:text-zinc-100" : "text-zinc-700"}`}
            >
              <span aria-hidden="true" className={`flex size-[18px] shrink-0 items-center justify-center rounded-full border ${option.value === value ? "border-teal-600 bg-teal-600 text-white dark:border-teal-500 dark:bg-teal-500" : "border-zinc-300 bg-transparent dark:border-zinc-500"}`}>
                {option.value === value && (
                  <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d="m3.5 8 3 3 6-6" /></svg>
                )}
              </span>
              <span className="min-w-0 flex-1">{option.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
