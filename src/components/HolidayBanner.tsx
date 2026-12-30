import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { CalendarCheck, CalendarClock, CalendarDays, CalendarX, ChevronDown, X } from "lucide-react";
import { formatNoticeDate, holidayNotice, isNoticeActive, nzToday, type HolidayNotice } from "@/content/holidayNotice";

/** Height of the banner strip. Pages push their content down by this much while it shows. */
export const HOLIDAY_BANNER_HEIGHT = "2.25rem";

type Props = {
  notice?: HolidayNotice;
  /** For tests: the NZ date to treat as today. */
  today?: string;
};

/** "Mon 11 Jan" */
function shortDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-NZ", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })
    .format(new Date(Date.UTC(y, m - 1, d)))
    .replace(",", "");
}

export function useHolidayBannerActive(notice: HolidayNotice = holidayNotice, today?: string): boolean {
  const location = useLocation();
  const forced = new URLSearchParams(location.search).get("holiday") === "1";
  if (location.pathname.startsWith("/admin")) return false;
  return forced || isNoticeActive(notice, today ?? nzToday());
}

/**
 * Christmas closure strip across the top of the site. Hover (or tap on a phone) opens the full dates.
 * Dates come from src/content/holidayNotice.ts; it disappears on its own on reopening day.
 */
const HolidayBanner = ({ notice = holidayNotice, today }: Props) => {
  const active = useHolidayBannerActive(notice, today);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const todayNz = today ?? nzToday();
  const closedNow = todayNz >= notice.closedFrom;
  const back = shortDate(notice.reopens);

  // Push the page down by the banner's height while it shows (the header is fixed).
  useEffect(() => {
    const root = document.documentElement;
    if (active) root.style.setProperty("--holiday-banner-h", HOLIDAY_BANNER_HEIGHT);
    else root.style.removeProperty("--holiday-banner-h");
    return () => {
      root.style.removeProperty("--holiday-banner-h");
    };
  }, [active]);

  // Tap outside or Esc closes the details.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!active) return null;

  const rows = [
    // Once we've closed, the last working day is past and only clutters the panel.
    ...(closedNow
      ? []
      : [{ icon: CalendarClock, label: "Last working day", value: formatNoticeDate(notice.lastWorkingDay), highlight: false }]),
    { icon: CalendarX, label: "Closed", value: `${shortDate(notice.closedFrom)} – ${shortDate(notice.closedTo)}`, highlight: true },
    { icon: CalendarCheck, label: "Back on", value: formatNoticeDate(notice.reopens), highlight: false },
  ];

  return (
    <div
      ref={wrapRef}
      className="relative bg-primary text-primary-foreground"
      // Hover opens it with a mouse only; a tap on a phone goes through onClick instead.
      onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls="holiday-banner-details"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-center gap-2 px-4 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
        style={{ height: HOLIDAY_BANNER_HEIGHT }}
      >
        <CalendarDays aria-hidden className="h-4 w-4 shrink-0" />
        <span className="truncate">
          {closedNow ? (
            <>
              Closed for the holidays<span className="hidden sm:inline">, back {formatNoticeDate(notice.reopens)}</span>
              <span className="sm:hidden">, back {back}</span>
            </>
          ) : (
            <>
              Christmas hours<span className="hidden sm:inline">: closed {shortDate(notice.closedFrom)} to {shortDate(notice.closedTo)}, back {back}</span>
              <span className="sm:hidden">: back {back}</span>
            </>
          )}
        </span>
        <span className="hidden shrink-0 font-normal text-white sm:inline">· Details</span>
        <ChevronDown aria-hidden className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          id="holiday-banner-details"
          role="region"
          aria-label="Christmas and New Year holiday hours"
          className="absolute left-1/2 top-full z-[60] w-[calc(100vw-1.5rem)] max-w-md -translate-x-1/2 border border-border bg-background text-left text-sm leading-relaxed text-foreground shadow-[0_16px_48px_rgba(0,0,0,0.45)]"
        >
          <div className="relative bg-primary/5 px-5 pb-3 pt-4">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close holiday hours"
              className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center text-muted-foreground hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-5 w-5" />
            </button>
            <p className="text-lg font-bold text-primary">{notice.title}</p>
            <p className="text-muted-foreground">{notice.subtitle}</p>
          </div>
          <dl className="divide-y divide-border border-y border-border bg-secondary">
            {rows.map(({ icon: Icon, label, value, highlight }) => (
              <div key={label} className="flex items-start gap-3 px-5 py-3">
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center ${
                    highlight ? "bg-primary text-primary-foreground" : "bg-background text-primary"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
          <p className="px-5 py-4">
            We'll still answer enquiries by email over the break. Email{" "}
            <a href="mailto:admin@balustrading.co.nz" className="font-semibold text-primary underline-offset-2 hover:underline">
              admin@balustrading.co.nz
            </a>{" "}
            or{" "}
            <a href="/#contact" onClick={() => setOpen(false)} className="font-semibold text-primary underline-offset-2 hover:underline">
              send us an enquiry
            </a>
            .
          </p>
        </div>
      )}
    </div>
  );
};

export default HolidayBanner;
