import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import HolidayBanner from "./HolidayBanner";
import { formatNoticeDate, isNoticeActive, nzToday, type HolidayNotice } from "@/content/holidayNotice";

const notice: HolidayNotice = {
  id: "test-notice",
  title: "Christmas & New Year",
  subtitle: "Holiday hours",
  showFrom: "2026-12-01",
  lastWorkingDay: "2026-12-22",
  closedFrom: "2026-12-23",
  closedTo: "2027-01-10",
  reopens: "2027-01-11",
};

const renderAt = (path: string, today: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <HolidayBanner notice={notice} today={today} />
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
    expect(formatNoticeDate("2026-12-22")).toMatch(/Tuesday,? 22 December 2026/);
  });

  it("uses the New Zealand date, not UTC", () => {
    expect(nzToday(new Date("2027-01-10T11:30:00Z"))).toBe("2027-01-11");
  });
});

describe("HolidayBanner", () => {
  it("says when we're back while closed, and shows the dates on tap", () => {
    renderAt("/", "2026-12-30");
    const button = screen.getByRole("button", { expanded: false });
    expect(button).toHaveTextContent(/Closed for the holidays/);
    expect(screen.queryByText("Back on")).not.toBeInTheDocument();
    fireEvent.click(button);
    expect(screen.getByText("Back on")).toBeInTheDocument();
    // Already closed, so the last working day is left out.
    expect(screen.queryByText("Last working day")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "admin@balustrading.co.nz" })).toBeInTheDocument();
    expect(document.documentElement.style.getPropertyValue("--holiday-banner-h")).not.toBe("");
  });

  it("shows the coming closure before the break", () => {
    renderAt("/", "2026-12-10");
    const button = screen.getByRole("button");
    expect(button).toHaveTextContent(/Christmas hours/);
    fireEvent.click(button);
    expect(screen.getByText("Last working day")).toBeInTheDocument();
  });

  it("is gone once the office has reopened", () => {
    renderAt("/", "2027-01-11");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(document.documentElement.style.getPropertyValue("--holiday-banner-h")).toBe("");
  });

  it("never shows on the admin dashboard", () => {
    renderAt("/admin", "2026-12-30");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("?holiday=1 forces it on for previewing", () => {
    renderAt("/?holiday=1", "2027-02-01");
    expect(screen.getByRole("button", { expanded: false })).toBeInTheDocument();
  });
});
