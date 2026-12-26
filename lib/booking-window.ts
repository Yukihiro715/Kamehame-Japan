/** Last bookable day, measured in calendar months from today in Japan. */
export function lastAdvanceBookingDate(months: number, now = Date.now()) {
  const today = new Date(now + 9 * 3600000);
  const targetMonth = today.getUTCMonth() + months;
  const monthEnd = new Date(Date.UTC(today.getUTCFullYear(), targetMonth + 1, 0)).getUTCDate();
  return new Date(Date.UTC(today.getUTCFullYear(), targetMonth, Math.min(today.getUTCDate(), monthEnd)))
    .toISOString().slice(0, 10);
}


export interface ScheduleSeason {
  from: string;
  to: string;
  startTimes: string[];
  closedWeekdays?: number[];
}

/** Select the alternate timetable for a month/day range, including year-end ranges. */
export function scheduleSeason(date: string, season?: ScheduleSeason) {
  if (!season) return undefined;
  const day = date.slice(5);
  const { from, to } = season;
  return (from <= to ? day >= from && day <= to : day >= from || day <= to) ? season : undefined;
}

/** Date-specific shifts of a weekly closure. Annual and seasonal closures still apply.
 * Yuki closes on Mondays, or the next non-holiday weekday if Monday is a holiday.
 * Official 2026–27 holidays: https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html
 * Extend with the official 2028 calendar when published. */
export type WeeklyClosureMove = { from: string; to: string };
export const YUKI_WEEKLY_CLOSURE_MOVES: WeeklyClosureMove[] = [
  { from: "2026-01-12", to: "2026-01-13" },
  { from: "2026-02-23", to: "2026-02-24" },
  { from: "2026-05-04", to: "2026-05-07" },
  { from: "2026-07-20", to: "2026-07-21" },
  { from: "2026-09-21", to: "2026-09-24" },
  { from: "2026-10-12", to: "2026-10-13" },
  { from: "2026-11-23", to: "2026-11-24" },
  { from: "2027-01-11", to: "2027-01-12" },
  { from: "2027-03-22", to: "2027-03-23" },
  { from: "2027-05-03", to: "2027-05-06" },
  { from: "2027-07-19", to: "2027-07-20" },
  { from: "2027-09-20", to: "2027-09-21" },
  { from: "2027-10-11", to: "2027-10-12" },
];
export function isWeeklyClosed(date: string, weekdays?: number[], moves?: WeeklyClosureMove[]) {
  if (moves?.some(move => move.to === date)) return true;
  if (moves?.some(move => move.from === date)) return false;
  return weekdays?.includes(new Date(`${date}T00:00:00Z`).getUTCDay()) ?? false;
}
