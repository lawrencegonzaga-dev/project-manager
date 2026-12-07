import { describe, expect, it } from "vitest";
import {
  addDaysToDateString,
  endOfWeekDateString,
  FLOWBOARD_TIME_ZONE,
  formatDateOnly,
  workspaceDateString,
} from "./date-only";

describe("workspaceDateString", () => {
  it("maps one fixed instant differently per explicit time zone", () => {
    // A fixed instant makes these assertions pass identically on machines
    // and CI runners set to any timezone.
    const instant = new Date("2026-08-27T16:30:00Z");
    expect(workspaceDateString(instant, "Asia/Manila")).toBe("2026-08-28"); // 00:30 next day at UTC+8
    expect(workspaceDateString(instant, "UTC")).toBe("2026-08-27");
  });

  it("keeps the same calendar day one second before the Manila boundary", () => {
    expect(
      workspaceDateString(new Date("2026-08-27T15:59:59Z"), "Asia/Manila"),
    ).toBe("2026-08-27");
  });

  it("falls back to the previous calendar day west of UTC", () => {
    // 02:30Z is still the prior evening where summer DST is UTC-4.
    expect(
      workspaceDateString(new Date("2026-08-27T02:30:00Z"), "America/New_York"),
    ).toBe("2026-08-26");
  });

  it("defaults to the configured workspace time zone", () => {
    const instant = new Date("2026-08-27T16:30:00Z");
    expect(workspaceDateString(instant)).toBe(
      workspaceDateString(instant, FLOWBOARD_TIME_ZONE),
    );
  });
});

describe("addDaysToDateString", () => {
  it("crosses month and year boundaries without shifting days", () => {
    expect(addDaysToDateString("2026-01-31", 1)).toBe("2026-02-01");
    expect(addDaysToDateString("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDaysToDateString("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDaysToDateString("2026-02-28", 1)).toBe("2026-03-01");
  });

  it("is independent of the runtime timezone", () => {
    expect(addDaysToDateString("2026-08-27", 14)).toBe("2026-09-10");
    expect(addDaysToDateString("2026-08-27", 0)).toBe("2026-08-27");
  });
});

describe("endOfWeekDateString", () => {
  it("returns the upcoming Sunday and the same day when already Sunday", () => {
    // 2026-08-26 is a Wednesday; its week ends 2026-08-30 (Sunday).
    expect(endOfWeekDateString("2026-08-26")).toBe("2026-08-30");
    expect(endOfWeekDateString("2026-08-24")).toBe("2026-08-30");
    expect(endOfWeekDateString("2026-08-30")).toBe("2026-08-30");
  });
});

describe("formatDateOnly", () => {
  it("renders the stored calendar day without shifting it", () => {
    expect(formatDateOnly("2026-08-27")).toBe("Aug 27");
    expect(formatDateOnly("2026-01-01")).toBe("Jan 1");
    expect(
      formatDateOnly("2026-03-01", {
        weekday: "short",
        month: "short",
        day: "numeric",
      }),
    ).toBe("Sun, Mar 1");
  });
});
