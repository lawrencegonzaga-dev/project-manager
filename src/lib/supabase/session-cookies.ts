import type { CookieOptions } from "@supabase/ssr";

export const rememberSessionCookie = "flowboard-remember";
export const rememberedEmailCookie = "flowboard-remembered-email";
export const rememberMaxAge = 400 * 24 * 60 * 60;

export function sessionCookieOptions(
  options: CookieOptions,
  sessionOnly: boolean,
): CookieOptions {
  // A removal must keep its expiry even for a browser-session cookie.
  if (!sessionOnly || options.maxAge === 0) return options;
  const sessionOptions = { ...options };
  delete sessionOptions.maxAge;
  delete sessionOptions.expires;
  return sessionOptions;
}
