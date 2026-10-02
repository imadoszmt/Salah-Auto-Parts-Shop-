import 'server-only'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

/**
 * Service-role client. Bypasses RLS entirely.
 * NEVER import this file in a Client Component.
 * Only use inside server actions / route handlers for operations that
 * must run with elevated privileges (place_order, admin mutations,
 * reading an order by public_token for guests, etc.).
 */
export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  )
}
