import 'server-only'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { getSupabaseUrl } from '@/lib/supabase/config'

/**
 * Service-role client. Bypasses RLS entirely.
 * NEVER import this file in a Client Component.
 * Only use inside server actions / route handlers for operations that
 * must run with elevated privileges (place_order, admin mutations,
 * reading an order by public_token for guests, etc.).
 */
export function createAdminClient() {
  const { url } = getSupabaseUrl()
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not configured.')
  return createSupabaseClient(
    url,
    key,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  )
}
