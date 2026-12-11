import { describe, expect, it } from "vitest";
import { sessionCookieOptions } from "./session-cookies";

describe("sessionCookieOptions", () => {
  const persistent = { path: "/", maxAge: 60, expires: new Date("2030-01-01") };

  it("keeps expiration when remember me is enabled", () => {
    expect(sessionCookieOptions(persistent, false)).toEqual(persistent);
  });

  it("removes expiration from new browser-session cookies", () => {
    expect(sessionCookieOptions(persistent, true)).toEqual({ path: "/" });
  });

  it("keeps Supabase cookie deletion intact for a browser-session login", () => {
    const removal = { path: "/", maxAge: 0, expires: new Date(0) };
    expect(sessionCookieOptions(removal, true)).toEqual(removal);
  });
});
