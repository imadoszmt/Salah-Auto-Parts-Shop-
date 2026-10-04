import 'server-only'
import { createClient } from '@/lib/supabase/server'
import type { HeaderUser } from '@/components/header'

export async function getHeaderUser(): Promise<HeaderUser> {
  const supabase = await createClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError || !user) return null

  const name =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split('@')[0] ||
    'Account'

  const { data: isAdmin, error: adminError } = await supabase.rpc('is_admin')
  if (adminError) {
    console.error('Unable to determine Supabase admin status:', adminError.message)
  }

  return { name: String(name), email: user.email ?? '', isAdmin: Boolean(isAdmin) }
}
