import { createBrowserClient } from '@supabase/ssr'
import { getSupabaseUrl } from '@/lib/supabase/config'

export function createClient() {
  const { url, key } = getSupabaseUrl()
  return createBrowserClient(
    url,
    key
  )
}
