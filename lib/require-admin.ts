import 'server-only'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

/**
 * Server-side guard for /admin pages and admin server actions.
 * Redirects signed-out users to /login, and non-admin signed-in users get a 403
 * via notFound() (avoids leaking that admin area exists to non-admins beyond
 * what the /admin route itself already implies).
 * Returns the verified user id on success.
 */
export async function requireAdmin() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login?next=/admin')

  const { data } = await supabase.rpc('is_admin')
  const isAdmin = Boolean(data)

  if (!isAdmin) {
    // 403-ish: treat as "not found" for the admin area so we don't advertise it.
    notFound()
  }

  return user.id
}
