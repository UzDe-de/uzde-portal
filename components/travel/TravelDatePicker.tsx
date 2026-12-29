"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { formatTravelDate, isTravelDate, shiftTravelDay, shiftTravelMonth, travelMonthDays, travelToday } from "@/lib/travel/travel-calendar";
import styles from "./TravelEditorial.module.css";

type Props = Readonly<{
  locale: "uz" | "de";
  initialDate: string;
  timeZone: string;
  selectedDate?: string;
  onDateChange?: (date: string) => void;
  fieldLabel?: string;
  emptyLabel?: string;
  inputName?: string;
  invalid?: boolean;
  errorId?: string;
}>;

export default function TravelDatePicker({ locale, initialDate, timeZone, selectedDate, onDateChange, fieldLabel, emptyLabel, inputName = "date", invalid, errorId }: Props) {
  const de = locale === "de";
  const [internalValue, setValue] = useState(initialDate);
  const value = selectedDate ?? internalValue;
  const [open, setOpen] = useState(false);
  const [today, setToday] = useState("");
  const [activeDay, setActiveDay] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const active = useRef<HTMLButtonElement>(null);
  const shouldFocus = useRef(false);
  const id = useId();
  const label = fieldLabel ?? (de ? "Datum" : "Sana");
  const anyDate = emptyLabel ?? (de ? "Alle Tage" : "Barça sanalar");

  useEffect(() => {
    if (!open) return;
    if (shouldFocus.current) {
      active.current?.focus({ preventScroll: true });
      active.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
      shouldFocus.current = false;
    }
  }, [open, activeDay]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  function close(restoreFocus: boolean) {
    setOpen(false);
    if (restoreFocus) trigger.current?.focus({ preventScroll: true });
  }

  function show() {
    const current = travelToday(timeZone);
    setToday(current);
    setActiveDay(isTravelDate(value) && value >= current ? value : current);
    shouldFocus.current = true;
    setOpen(true);
  }

  function choose(date: string) {
    setValue(date);
    onDateChange?.(date);
    close(true);
  }

  function move(candidate: string, focus: boolean) {
    if (!isTravelDate(candidate)) return;
    const next = candidate < today ? today : candidate;
    if (next === activeDay) return;
    shouldFocus.current = focus;
    setActiveDay(next);
  }

  function dayKey(event: KeyboardEvent<HTMLButtonElement>, date: string) {
    const day = new Date(date + "T00:00:00Z");
    const weekday = (day.getUTCDay() + 6) % 7;
    const offsets: Record<string, number> = {
      ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -weekday, End: 6 - weekday,
    };
    if (event.key === "PageUp" || event.key === "PageDown") {
      event.preventDefault();
      move(shiftTravelMonth(date, (event.key === "PageUp" ? -1 : 1) * (event.shiftKey ? 12 : 1)), true);
    } else if (Object.hasOwn(offsets, event.key)) {
      event.preventDefault();
      move(shiftTravelDay(date, offsets[event.key]), true);
    }
  }

  const weekdays = de ? ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"] : ["Du", "Se", "Ço", "Pa", "Ju", "Şa", "Ya"];

  return (
    <div
      ref={root}
      className={styles.calendarField}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") { event.preventDefault(); close(true); }
      }}
      onBlur={(event) => {
        if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close(false);
      }}
    >
      <input type="hidden" name={inputName} value={value} />
      <span className={styles.fieldLabel} id={`${id}-label`}>{label}</span>
      <button
        type="button" ref={trigger} id={`${id}-trigger`}
        aria-labelledby={`${id}-label ${id}-trigger`}
        aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? id : undefined} aria-describedby={invalid ? errorId : undefined} data-invalid={invalid || undefined}
        className={styles.calendarTrigger}
        onClick={() => open ? close(false) : show()}
      >
        <span>{value && isTravelDate(value) ? formatTravelDate(value, locale, { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : anyDate}</span>
        <CalendarDays size={18} aria-hidden="true" />
      </button>
      {open && activeDay && (
        <div className={styles.calendarPanel} role="dialog" id={id} aria-label={de ? "Reisedatum auswählen" : "Safar sanasini tanlaş"}>
          <div className={styles.calendarHeader}>
            <button type="button" aria-label={de ? "Vorheriger Monat" : "Oldingi oy"}
              disabled={activeDay.slice(0, 7) === today.slice(0, 7)}
              onClick={() => move(shiftTravelMonth(activeDay, -1), true)}>
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <strong aria-live="polite">{formatTravelDate(activeDay, locale, { month: "long", year: "numeric" })}</strong>
            <button type="button" aria-label={de ? "Nächster Monat" : "Keyingi oy"}
              disabled={activeDay.slice(0, 7) === "9999-12"}
              onClick={() => move(shiftTravelMonth(activeDay, 1), true)}>
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </div>
          <div className={styles.calendarWeek} aria-hidden="true">{weekdays.map(day => <span key={day}>{day}</span>)}</div>
          <div className={styles.calendarDays} role="group" aria-label={de ? "Tage" : "Kunlar"}>
            {travelMonthDays(activeDay).map((day, index) => day === null ? <span key={`blank-${index}`} aria-hidden="true" /> : (
              <button key={day} ref={day === activeDay ? active : undefined}
                type="button" disabled={day < today} tabIndex={day === activeDay ? 0 : -1}
                aria-label={formatTravelDate(day, locale, { dateStyle: "full" })}
                aria-pressed={day === value} aria-current={day === today ? "date" : undefined}
                onKeyDown={(event) => dayKey(event, day)} onClick={() => choose(day)}>
                {Number(day.slice(8))}
              </button>
            ))}
          </div>
          <div className={styles.calendarFooter}>
            <button type="button" onClick={() => choose("")}>{emptyLabel ? (de ? "Zurücksetzen" : "Tozalaş") : anyDate}</button>
            <button type="button" onClick={() => choose(today)}>{de ? "Heute" : "Bugun"}</button>
          </div>
        </div>
      )}
    </div>
  );
}
