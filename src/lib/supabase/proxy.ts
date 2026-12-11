import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { rememberSessionCookie, sessionCookieOptions } from "./session-cookies";

const SUPABASE_FETCH_TIMEOUT_MS = 2_000;

const fetchWithTimeout: typeof fetch = (input, init) => {
  const timeoutSignal = AbortSignal.timeout(SUPABASE_FETCH_TIMEOUT_MS);
  const signal = init?.signal
    ? AbortSignal.any([init.signal, timeoutSignal])
    : timeoutSignal;

  return fetch(input, { ...init, signal, cache: "no-store" });
};

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const pathname = request.nextUrl.pathname;
  const isAuthEntry = ["/", "/login", "/register"].includes(pathname);

  // Auth forms submit server actions to these routes. Only redirect navigation.
  if (
    pathname === "/demo" ||
    (isAuthEntry && !["GET", "HEAD"].includes(request.method))
  ) {
    return response;
  }

  const hasAuthSession = request.cookies
    .getAll()
    .some(({ name }) => name.includes("-auth-token"));

  // Supabase cannot refresh or validate a session when its API is unreachable.
  // Avoid a network request entirely for visitors without an auth session.
  if (!hasAuthSession) return response;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      global: { fetch: fetchWithTimeout },
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          const sessionOnly =
            request.cookies.get(rememberSessionCookie)?.value === "false";
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(
              name,
              value,
              sessionCookieOptions(options, sessionOnly),
            );
          });
          Object.entries(headers).forEach(([name, value]) =>
            response.headers.set(name, value),
          );
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (claims && isAuthEntry) {
    const redirectResponse = NextResponse.redirect(
      new URL("/dashboard", request.url),
    );
    response.cookies
      .getAll()
      .forEach((cookie) => redirectResponse.cookies.set(cookie));
    redirectResponse.headers.set("Cache-Control", "private, no-store");
    return redirectResponse;
  }

  return response;
}
