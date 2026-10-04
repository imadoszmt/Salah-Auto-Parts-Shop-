import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { CheckoutForm } from '@/app/checkout/checkout-form'

export default async function CheckoutPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/checkout')

  return (
    <main className="mx-auto max-w-2xl p-4 py-10">
      <h1 className="text-3xl font-bold">Checkout</h1>
      <p className="mt-2 text-muted-foreground">Enter your delivery details and we’ll contact you to confirm your order.</p>
      <CheckoutForm email={user.email ?? ''} />
    </main>
  )
}
