// Server-side Supabase client, bound to the request's cookies so it can read
// and refresh the signed-in user's session. Use this in Server Components,
// Route Handlers, and Server Actions. Still subject to Row Level Security.

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "./types";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          // In a Server Component, setting cookies throws — that's expected;
          // the middleware refreshes the session cookie instead. Swallow it.
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Called from a Server Component; ignore.
          }
        },
      },
    },
  );
}
