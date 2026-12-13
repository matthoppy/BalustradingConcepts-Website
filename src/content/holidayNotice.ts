// Christmas / New Year closure notice shown as a popup on the public site.
// Change the dates here each year. All dates are NZ calendar dates (YYYY-MM-DD).
// The popup shows from `showFrom` up to the day before `reopens`, and stops
// on its own once the office is open again.

export type HolidayNotice = {
  /** Changes whenever the dates change, so a visitor who dismissed last year's notice sees this one. */
  id: string;
  title: string;
  subtitle: string;
  /** First day the popup appears. */
  showFrom: string;
  lastWorkingDay: string;
  closedFrom: string;
  closedTo: string;
  reopens: string;
};

export const holidayNotice: HolidayNotice = {
  id: "holiday-2026-27",
  title: "Christmas & New Year",
  subtitle: "Holiday hours 2026–2027",
  showFrom: "2026-12-01",
  // PLACEHOLDER dates: confirm with the office before going live.
  lastWorkingDay: "2026-12-18",
  closedFrom: "2026-12-19",
  closedTo: "2027-01-10",
  reopens: "2027-01-11",
};

export const DISMISS_KEY_PREFIX = "bc-holiday-notice-dismissed:";

/** Today's date in New Zealand as YYYY-MM-DD, whatever the visitor's own time zone. */
export function nzToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Pacific/Auckland",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** True while the notice should be offered (before reopening day, from showFrom). */
export function isNoticeActive(notice: HolidayNotice, today: string): boolean {
  return today >= notice.showFrom && today < notice.reopens;
}

/** "Friday, 18 December 2026" */
export function formatNoticeDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-NZ", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}
