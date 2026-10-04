import 'server-only'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

/**
 * Server-side guard for /admin pages and admin server actions.
 * Redirects signed-out users to /login. Admin status is taken from the verified
 * JWT metadata first, with the database RPC as a compatibility check.
 * Returns the verified user id on success.
 */
export async function requireAdmin() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login?next=/admin')

  const { data, error } = await supabase.rpc('is_admin')
  if (error) {
    console.error('Unable to verify admin status:', error.message)
  }

  const isAdmin =
    user.app_metadata?.role === 'admin' || Boolean(data)

  if (!isAdmin) {
    console.error(`Admin access denied for user ${user.id}. Set app_metadata.role to admin and sign in again.`)
    notFound()
  }

  return user.id
}
