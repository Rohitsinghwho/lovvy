// Service-role Supabase client — BYPASSES Row Level Security. Server-only.
// Use only for trusted server operations that genuinely need to skip RLS
// (e.g. reading a published card for the public page without a user session).
// Never import this into client code; `server-only` makes that a build error.

import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

export function createAdminClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
