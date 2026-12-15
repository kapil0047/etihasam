import { fromZonedTime, formatInTimeZone } from "date-fns-tz";

export const DEFAULT_TZ = "Asia/Kolkata";

/** YYYY-MM-DD for the instant in the given zone. */
export function localDay(d: Date, tz: string): string {
  return formatInTimeZone(d, tz, "yyyy-MM-dd");
}

/** Convert a local wall-clock date + time in `tz` to a UTC instant. */
export function zonedToUtc(day: string, time: string, tz: string): Date {
  return fromZonedTime(`${day}T${time.length === 5 ? time + ":00" : time}`, tz);
}

export function fmtTime(d: Date, tz: string) {
  return formatInTimeZone(d, tz, "h:mm a");
}
export function fmtDate(d: Date, tz: string) {
  return formatInTimeZone(d, tz, "EEE d MMM yyyy");
}
export function fmtDateTime(d: Date, tz: string) {
  return formatInTimeZone(d, tz, "EEE d MMM yyyy, h:mm a");
}
export function fmtDayLabel(day: string) {
  // day is a calendar date; format at noon UTC to avoid boundary shifts.
  const d = new Date(`${day}T12:00:00Z`);
  return {
    weekday: formatInTimeZone(d, "UTC", "EEE"),
    dayNum: formatInTimeZone(d, "UTC", "d"),
    month: formatInTimeZone(d, "UTC", "MMM"),
    long: formatInTimeZone(d, "UTC", "EEEE d MMMM yyyy"),
  };
}
/** Short zone label such as "IST (Asia/Kolkata)". */
export function tzLabel(tz: string, at = new Date()) {
  const abbr = formatInTimeZone(at, tz, "zzz");
  return `${abbr === "GMT+5:30" ? "IST" : abbr} · ${tz}`;
}
export function addDaysToDay(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
