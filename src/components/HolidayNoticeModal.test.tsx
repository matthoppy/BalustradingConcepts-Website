import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { render, screen, act, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import HolidayNoticeModal from "./HolidayNoticeModal";
import {
  DISMISS_KEY_PREFIX,
  formatNoticeDate,
  isNoticeActive,
  nzToday,
  type HolidayNotice,
} from "@/content/holidayNotice";

const notice: HolidayNotice = {
  id: "test-notice",
  title: "Christmas & New Year",
  subtitle: "Holiday hours",
  showFrom: "2026-12-01",
  lastWorkingDay: "2026-12-18",
  closedFrom: "2026-12-19",
  closedTo: "2027-01-10",
  reopens: "2027-01-11",
};

const renderAt = (path: string, today: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <HolidayNoticeModal notice={notice} today={today} />
    </MemoryRouter>,
  );

describe("holiday notice dates", () => {
  it("is active from showFrom until the day before reopening", () => {
    expect(isNoticeActive(notice, "2026-11-30")).toBe(false);
    expect(isNoticeActive(notice, "2026-12-01")).toBe(true);
    expect(isNoticeActive(notice, "2027-01-10")).toBe(true);
    expect(isNoticeActive(notice, "2027-01-11")).toBe(false);
  });

  it("formats dates with the weekday", () => {
    expect(formatNoticeDate("2026-12-18")).toMatch(/Friday,? 18 December 2026/);
  });

  it("uses the New Zealand date, not UTC", () => {
    // 11:30 UTC on 10 Jan is already 11 Jan in NZ (NZDT, UTC+13).
    expect(nzToday(new Date("2027-01-10T11:30:00Z"))).toBe("2027-01-11");
  });
});

describe("HolidayNoticeModal", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });
  afterEach(() => vi.useRealTimers());

  it("opens during the holiday period and remembers dismissal", () => {
    const { unmount } = renderAt("/", "2026-12-15");
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Got it, thanks"));
    expect(localStorage.getItem(DISMISS_KEY_PREFIX + "test-notice")).toBe("1");
    unmount();

    renderAt("/", "2026-12-15");
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("stays closed once the office has reopened", () => {
    renderAt("/", "2027-01-11");
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("never shows on the admin dashboard", () => {
    renderAt("/admin", "2026-12-15");
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("?holiday=1 forces it open for previewing", () => {
    localStorage.setItem(DISMISS_KEY_PREFIX + "test-notice", "1");
    renderAt("/?holiday=1", "2027-02-01");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
