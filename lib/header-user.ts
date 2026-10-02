import 'server-only'
import { createClient } from '@/lib/supabase/server'
import type { HeaderUser } from '@/components/header'

export async function getHeaderUser(): Promise<HeaderUser> {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const name =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split('@')[0] ||
    'Account'

  let isAdmin = false
  try {
    const { data } = await supabase.rpc('is_admin')
    isAdmin = Boolean(data)
  } catch {
    isAdmin = false
  }

  return { name: String(name), email: user.email ?? '', isAdmin }
}
