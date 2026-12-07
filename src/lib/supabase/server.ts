import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient({
  sessionOnly = false,
}: { sessionOnly?: boolean } = {}) {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              const cookieOptions = { ...options };
              if (sessionOnly) {
                delete cookieOptions.maxAge;
                delete cookieOptions.expires;
              }
              cookieStore.set(name, value, cookieOptions);
            });
          } catch {
            // Server Components cannot write cookies. src/proxy.ts refreshes them.
          }
        },
      },
    },
  );
}
