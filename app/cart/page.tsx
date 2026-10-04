import { createClient } from '@/lib/supabase/server'
import { CartContent } from '@/app/cart/cart-content'

export default async function CartPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return <CartContent isSignedIn={Boolean(user)} />
}
