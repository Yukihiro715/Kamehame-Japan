import type { Experience } from "./catalog";
import { lastAdvanceBookingDate, scheduleSeason, isWeeklyClosed } from "./booking-window";

export type BookingSchedule = Partial<NonNullable<Experience["availability"]>> & {
  leadDays: number;
  cutoffTime: string;
  weekdaysOnly?: boolean;
  paused?: boolean;
};

export function bookingSchedule(x: Experience, product?: { adultOnly?: boolean; timeOnConfirmation?: boolean }): BookingSchedule {
  const a = x.availability;
  return {
    ...a, leadDays: a?.cutoffDays ?? 3, cutoffTime: a?.cutoffTime ?? "17:00",
    weekdaysOnly: product?.adultOnly, paused: !!(x.bookingPaused || x.pricePending),
    startTimes: a?.startTimes ?? (product && !product.timeOnConfirmation ? ["10:00"] : undefined),
  };
}

export function earliestBookingDate(x: Pick<BookingSchedule, "leadDays" | "cutoffTime" | "cutoffHours">, now = Date.now()) {
  const jst = new Date(now + (9 + (x.cutoffHours ?? 0)) * 3600000);
  if (!x.cutoffHours) {
    const [hour, minute] = x.cutoffTime.split(":").map(Number);
    const past = jst.getUTCHours() * 60 + jst.getUTCMinutes() >= hour * 60 + minute;
    jst.setUTCDate(jst.getUTCDate() + x.leadDays + Number(past));
  }
  return jst.toISOString().slice(0, 10);
}

/** Partner requests need three calendar days in Japan, or the venue's longer lead time. */
export function earliestPartnerDate(schedule?: BookingSchedule, now = Date.now()) {
  const minimum = new Date(now + (3 * 24 + 9) * 3600000).toISOString().slice(0, 10);
  const venue = schedule && earliestBookingDate(schedule, now);
  return venue && venue > minimum ? venue : minimum;
}

export function availableDate(date: string, schedule: BookingSchedule, now = Date.now()) {
  const parsed = new Date(`${date}T00:00:00Z`);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) return false;
  return !schedule.paused && date >= earliestBookingDate(schedule, now)
    && (!schedule.maxAdvanceMonths || date <= lastAdvanceBookingDate(schedule.maxAdvanceMonths, now))
    && isBookable(date, schedule, now);
}

/** True when a guest can pick `iso`: an announced date for dated products,
 *  otherwise any day outside the closed windows. */
export function isBookable(iso: string, x: Pick<BookingSchedule, "dates" | "closed" | "weekdaysOnly" | "weekendsOnly" | "openFrom" | "closedWeekdays" | "weeklyClosureMoves" | "cutoffHours" | "startTimes" | "scheduleSeason">, now = Date.now()) {
  if (x.openFrom && iso < x.openFrom) return false;
  const day = new Date(`${iso}T00:00:00Z`).getUTCDay();
  if (x.weekdaysOnly && [0,6].includes(day)) return false;
  if (x.weekendsOnly && ![0,6].includes(day)) return false;
  if (isWeeklyClosed(iso, x.closedWeekdays, x.weeklyClosureMoves) || scheduleSeason(iso, x.scheduleSeason)?.closedWeekdays?.includes(day)) return false;
  if (x.dates ? !x.dates.some((d) => d.date === iso && d.times.length > 0) : isClosed(iso, x.closed)) return false;
  return !x.cutoffHours || timesFor(x, iso, now).length > 0;
}

/** The first selectable date after the cutoff, respecting weekdays and closures. */
export function firstOpenDate(x: Pick<BookingSchedule, "dates" | "closed" | "weekdaysOnly" | "weekendsOnly" | "openFrom" | "closedWeekdays" | "weeklyClosureMoves" | "cutoffHours" | "startTimes" | "scheduleSeason">, min?: string): string | undefined {
  if (!min) return undefined;
  if (x.dates) return x.dates.filter(d => d.times.length > 0).map(d => d.date).sort().find(d => d >= min && isBookable(d, x));
  const day = new Date(`${min}T00:00:00Z`);
  if (!Number.isFinite(day.getTime())) return undefined;
  for (let i = 0; i <= 366; i++, day.setUTCDate(day.getUTCDate() + 1)) {
    const iso = day.toISOString().slice(0, 10);
    if (isBookable(iso, x)) return iso;
  }
  return undefined;
}

/** Start times offered on `iso` (all of them when no date is chosen yet). */
export function timesFor(x: Pick<BookingSchedule, "dates" | "startTimes" | "cutoffHours" | "scheduleSeason">, iso?: string, now = Date.now()): string[] {
  const offered = x.dates && iso ? x.dates.find((d) => d.date === iso)?.times ?? [] : (iso ? scheduleSeason(iso, x.scheduleSeason)?.startTimes : undefined) ?? x.startTimes ?? [];
  if (!x.cutoffHours || !iso) return offered;
  const earliest = now + x.cutoffHours * 60 * 60 * 1000;
  return offered.filter((time) => {
    const start = new Date(`${iso}T${time}:00+09:00`).getTime();
    return Number.isFinite(start) && start >= earliest;
  });
}

/** True when the month-day of `iso` falls inside a closed window (windows may wrap the year end). */
export function isClosed(iso: string, windows?: { from: string; to: string }[]) {
  if (!windows?.length) return false;
  const md = iso.slice(5);
  return windows.some((w) => (w.from <= w.to ? md >= w.from && md <= w.to : md >= w.from || md <= w.to));
}
