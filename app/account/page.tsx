import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { formatPrice } from '@/lib/constants'

export default async function AccountPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/account')
  const { data: orders, error } = await supabase
    .from('orders')
    .select('order_number, status, total_amount, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (
    <main className="mx-auto max-w-5xl p-4 py-10">
      <h1 className="text-3xl font-bold">My orders</h1>
      {!orders?.length ? <p className="mt-6 text-muted-foreground">You have not placed any orders yet.</p> : (
        <div className="mt-6 overflow-hidden rounded-xl border">
          {orders.map((order) => (
            <div key={order.order_number} className="flex items-center justify-between border-b p-4 last:border-b-0">
              <div><p className="font-medium">Order #{order.order_number}</p><p className="text-sm text-muted-foreground">{new Date(order.created_at).toLocaleDateString()}</p></div>
              <div className="text-right"><p className="font-semibold">{formatPrice(Number(order.total_amount))}</p><p className="text-sm capitalize text-muted-foreground">{order.status}</p></div>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
