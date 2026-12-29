/** Date-only helpers: UTC arithmetic avoids daylight-saving and timezone shifts. */
export function isTravelDate(value: string): boolean {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function travelToday(timeZone: string, now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const get = (kind: string) => parts.find(part => part.type === kind)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function formatTravelDate(date: string, locale: "uz" | "de", options: Intl.DateTimeFormatOptions): string {
  const formatted = new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "uz-UZ", {
    ...options, timeZone: "UTC",
  }).format(new Date(date + "T00:00:00Z"));
  // Intl uses the older Uzbek spelling for weekday names.
  return locale === "de" ? formatted : formatted
    .replace(/Sh/g, "Ş").replace(/sh/g, "ş")
    .replace(/Ch/g, "Ç").replace(/ch/g, "ç");
}

export function shiftTravelDay(date: string, offset: number): string {
  const day = new Date(date + "T00:00:00Z");
  day.setUTCDate(day.getUTCDate() + offset);
  return day.toISOString().slice(0, 10);
}

export function shiftTravelMonth(date: string, offset: number): string {
  const day = new Date(date + "T00:00:00Z");
  const originalDay = day.getUTCDate();
  day.setUTCDate(1);
  day.setUTCMonth(day.getUTCMonth() + offset);
  const lastDay = new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth() + 1, 0)).getUTCDate();
  day.setUTCDate(Math.min(originalDay, lastDay));
  return day.toISOString().slice(0, 10);
}

/** Monday-first month grid. Empty cells are not selectable. */
export function travelMonthDays(date: string): Array<string | null> {
  const first = date.slice(0, 7) + "-01";
  const month = new Date(first + "T00:00:00Z");
  const leading = (month.getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0)).getUTCDate();
  const cells: Array<string | null> = Array.from({ length: leading }, () => null);
  for (let index = 0; index < count; index++) cells.push(shiftTravelDay(first, index));
  while (cells.length % 7) cells.push(null);
  return cells;
}
