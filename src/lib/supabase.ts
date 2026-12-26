import { createClient } from "@supabase/supabase-js";
import { getServerEnv } from "./env";

/**
 * Server-only Supabase client. The secret key bypasses Row Level Security,
 * so never import this from client code. Create lazily per call — env is
 * not required at import/build time.
 */
export function createSupabaseServerClient() {
  const env = getServerEnv();
  return createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
}
