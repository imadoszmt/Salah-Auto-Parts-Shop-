import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { getSupabaseUrl } from '@/lib/supabase/config'
import type { SupabaseClient, User } from '@supabase/supabase-js'

export async function getRequestUser(request: Request): Promise<{
  client: SupabaseClient
  user: User
} | null> {
  const authorization = request.headers.get('authorization')
  if (authorization?.startsWith('Bearer ')) {
    const { url, key } = getSupabaseUrl()
    const client = createSupabaseClient(url, key, {
      global: { headers: { Authorization: authorization } },
      auth: { autoRefreshToken: false, persistSession: false },
    })
    const { data: { user }, error } = await client.auth.getUser()
    return error || !user ? null : { client, user }
  }

  const client = await createClient()
  const { data: { user }, error } = await client.auth.getUser()
  return error || !user ? null : { client, user }
}
