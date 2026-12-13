import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { CalendarCheck, CalendarClock, CalendarX, Info, Snowflake, Sparkles, X } from "lucide-react";
import {
  DISMISS_KEY_PREFIX,
  formatNoticeDate,
  holidayNotice,
  isNoticeActive,
  nzToday,
  type HolidayNotice,
} from "@/content/holidayNotice";

type Props = {
  notice?: HolidayNotice;
  /** For tests: the NZ date to treat as today. */
  today?: string;
};

function readDismissed(id: string): boolean {
  try {
    return window.localStorage.getItem(DISMISS_KEY_PREFIX + id) === "1";
  } catch {
    return false;
  }
}

function writeDismissed(id: string) {
  try {
    window.localStorage.setItem(DISMISS_KEY_PREFIX + id, "1");
  } catch {
    // Private mode or storage blocked: the notice just shows again next visit.
  }
}

const HolidayNoticeModal = ({ notice = holidayNotice, today }: Props) => {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  // `?holiday=1` forces the notice open (for previewing), even after dismissal or out of season.
  const forced = new URLSearchParams(location.search).get("holiday") === "1";
  const onAdmin = location.pathname.startsWith("/admin");

  useEffect(() => {
    if (onAdmin) return;
    if (forced) {
      setOpen(true);
      return;
    }
    if (!isNoticeActive(notice, today ?? nzToday())) return;
    if (readDismissed(notice.id)) return;
    const timer = window.setTimeout(() => setOpen(true), 800);
    return () => window.clearTimeout(timer);
    // Only decide once per page load, not on every in-site navigation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) writeDismissed(notice.id);
  };

  if (onAdmin) return null;

  const rows = [
    { icon: CalendarClock, label: "Last working day", value: formatNoticeDate(notice.lastWorkingDay), highlight: false },
    {
      icon: CalendarX,
      label: "Closed",
      value: `${formatNoticeDate(notice.closedFrom)} – ${formatNoticeDate(notice.closedTo)}`,
      highlight: true,
    },
    { icon: CalendarCheck, label: "Back on", value: formatNoticeDate(notice.reopens), highlight: false },
  ];

  return (
    <DialogPrimitive.Root open={open} onOpenChange={handleOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-black/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          className="fixed left-1/2 top-1/2 z-[60] flex max-h-[92vh] w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden bg-background shadow-2xl duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
        >
          {/* Header */}
          <div className="relative overflow-hidden bg-primary px-6 pb-6 pt-7 text-center text-primary-foreground">
            <div aria-hidden className="pointer-events-none absolute -left-10 -top-10 h-32 w-32 rounded-full border border-white/15" />
            <div aria-hidden className="pointer-events-none absolute -bottom-12 -right-8 h-36 w-36 rounded-full border border-white/15" />
            <DialogPrimitive.Close
              className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </DialogPrimitive.Close>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/80">Balustrading Concepts</p>
            <div aria-hidden className="mt-3 flex items-center justify-center gap-3 text-white/80">
              <Sparkles className="h-3.5 w-3.5" />
              <Snowflake className="h-6 w-6 text-white" />
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <DialogPrimitive.Title className="mt-3 text-2xl font-bold sm:text-3xl">{notice.title}</DialogPrimitive.Title>
            <p className="mt-1 text-lg text-white/90">{notice.subtitle}</p>
          </div>

          {/* Body */}
          <div className="overflow-y-auto px-6 py-5 text-sm leading-relaxed text-foreground">
            <DialogPrimitive.Description>
              Our office and workshop close over the Christmas and New Year break. Here are the dates:
            </DialogPrimitive.Description>

            <dl className="mt-4 divide-y divide-border border border-border bg-secondary">
              {rows.map(({ icon: Icon, label, value, highlight }) => (
                <div key={label} className="flex items-start gap-3 px-4 py-3">
                  <span
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center ${
                      highlight ? "bg-primary text-primary-foreground" : "bg-background text-primary"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</dt>
                    <dd className={`font-semibold ${highlight ? "text-primary" : ""}`}>{value}</dd>
                  </div>
                </div>
              ))}
            </dl>

            <p className="mt-4">
              We'll still answer enquiries by email over the break. Email{" "}
              <a href="mailto:admin@balustrading.co.nz" className="font-semibold text-primary underline-offset-2 hover:underline">
                admin@balustrading.co.nz
              </a>{" "}
              or send an enquiry through the website.
            </p>

            <div className="mt-4 flex gap-3 border-l-4 border-primary bg-primary/5 px-4 py-3">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <p>
                Need balustrades, pool fencing or a heat pump cover before the break? Get your order in early so we can
                fit it in.
              </p>
            </div>

            <p className="mt-5 text-center font-semibold text-primary">Merry Christmas & Happy New Year!</p>
            <p className="mt-1 text-center text-xs italic text-muted-foreground">From the Balustrading Concepts team</p>
          </div>

          {/* Footer */}
          <div className="border-t border-border px-6 py-4">
            <DialogPrimitive.Close className="w-full bg-primary py-3 font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              Got it, thanks
            </DialogPrimitive.Close>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};

export default HolidayNoticeModal;
