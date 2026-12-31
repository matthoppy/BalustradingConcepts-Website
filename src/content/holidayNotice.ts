// Christmas / New Year closure notice, shown as a banner across the top of the public site.
// Change the dates here each year. All dates are NZ calendar dates (YYYY-MM-DD).
// The banner shows from `showFrom` up to the day before `reopens`, and stops
// on its own once the office is open again.

export type HolidayNotice = {
  /** Change it each year along with the dates. */
  id: string;
  title: string;
  subtitle: string;
  /** First day the banner appears. */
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
  lastWorkingDay: "2026-12-22",
  closedFrom: "2026-12-23",
  closedTo: "2027-01-10",
  reopens: "2027-01-11",
};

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

/** True while the office is closed for the holidays. Emails are still answered. */
export const isClosed = (today = nzToday()): boolean => today >= holidayNotice.closedFrom && today < holidayNotice.reopens;

/** When a customer can expect to hear from us, in the designer and the thank-you email: not while the office is closed. */
export const replyTime = (today = nzToday()): string =>
  isClosed(today)
    ? `once we’re back from the holidays on ${formatNoticeDate(holidayNotice.reopens)}`
    : "within a few hours";
