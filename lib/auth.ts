// Server-side auth helpers.
import { createClient } from "@/lib/supabase/server";

/** The currently signed-in user, or null. Safe to call in Server Components. */
export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}
