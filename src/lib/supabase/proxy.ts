import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          const sessionOnly = request.cookies.get("flowboard-remember")?.value === "false";
          cookiesToSet.forEach(({ name, value, options }) => {
            const cookieOptions = { ...options };
            if (sessionOnly) {
              delete cookieOptions.maxAge;
              delete cookieOptions.expires;
            }
            response.cookies.set(name, value, cookieOptions);
          });
          Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
        },
      },
    },
  );

  await supabase.auth.getClaims();
  return response;
}
