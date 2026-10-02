'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'

export function GoogleSignInButton({
  next = '/',
  label = 'Continue with Google',
}: {
  next?: string
  label?: string
}) {
  const [loading, setLoading] = useState(false)

  const signIn = async () => {
    setLoading(true)
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    })
  }

  return (
    <Button type="button" onClick={signIn} disabled={loading} className="w-full">
      {loading ? 'Redirecting…' : label}
    </Button>
  )
}
