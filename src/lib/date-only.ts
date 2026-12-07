// Flowboard date-only rule
//
// Database DATE columns (tasks.due_date, projects.due_date) are bare calendar
// days like 2026-08-27 with no timezone. All "today / overdue / this week /
// horizon" logic therefore compares plain YYYY-MM-DD strings derived in ONE
// configured workspace time zone (NEXT_PUBLIC_FLOWBOARD_TIME_ZONE), used
// identically by server code and browser code so the deployment server's own
// zone can never influence business logic. This is deliberately a
// single-workspace setting, not per-user timezone support.
//
// Rendering a stored DATE back to text stays pinned to UTC on both parse and
// format sides, so the displayed day always equals the stored day.

/** The one workspace time zone shared by server and client date-only logic. */
export const FLOWBOARD_TIME_ZONE =
  process.env.NEXT_PUBLIC_FLOWBOARD_TIME_ZONE?.trim() || "Asia/Manila";

/**
 * YYYY-MM-DD for the given instant in the workspace time zone.
 * Accepts an explicit timeZone argument so tests can pin behavior
 * deterministically regardless of the machine running them.
 */
export function workspaceDateString(
  date = new Date(),
  timeZone: string = FLOWBOARD_TIME_ZONE,
): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPart["type"]) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return `${value("year")}-${value("month")}-${value("day")}`;
}

/** Adds whole days to a YYYY-MM-DD string, returning a YYYY-MM-DD string. */
export function addDaysToDateString(value: string, amount: number): string {
  // Arithmetic happens entirely in UTC space (anchored at noon to sidestep any
  // DST edge cases), so the result never depends on the runtime zone.
  const shifted = new Date(`${value}T12:00:00Z`);
  shifted.setUTCDate(shifted.getUTCDate() + amount);
  return shifted.toISOString().slice(0, 10);
}

/** Last day (Sunday) of the week containing the given YYYY-MM-DD string. */
export function endOfWeekDateString(value: string): string {
  const weekday = new Date(`${value}T12:00:00Z`).getUTCDay();
  return addDaysToDateString(value, (7 - weekday) % 7);
}

/** Formats a stored YYYY-MM-DD DATE as short text ("Aug 27") without shifting days. */
export function formatDateOnly(
  value: string,
  options: Intl.DateTimeFormatOptions = {},
): string {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    ...options,
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}
