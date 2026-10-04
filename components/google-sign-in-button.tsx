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
  const [error, setError] = useState('')

  const signIn = async () => {
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { error: signInError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    })
    if (signInError) {
      setError(signInError.message)
      setLoading(false)
    }
  }

  return (
    <>
      <Button type="button" onClick={signIn} disabled={loading} className="w-full">
        {loading ? 'Redirecting…' : label}
      </Button>
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
    </>
  )
}
