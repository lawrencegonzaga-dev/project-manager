import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";
import { rememberSessionCookie, sessionCookieOptions } from "./session-cookies";

export async function createClient({
  sessionOnly,
}: { sessionOnly?: boolean } = {}) {
  const cookieStore = await cookies();
  const useSessionCookies =
    sessionOnly ?? cookieStore.get(rememberSessionCookie)?.value === "false";

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      global: {
        fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
      },
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(
                name,
                value,
                sessionCookieOptions(options, useSessionCookies),
              );
            });
          } catch {
            // Server Components cannot write cookies. src/proxy.ts refreshes them.
          }
        },
      },
    },
  );
}

// React keeps this lookup within the current server render.
export const getVerifiedUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});
