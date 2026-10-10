'use client'

import Link from 'next/link'
import { Trash2 } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatPrice } from '@/lib/constants'
import { selectCartItems, selectCartSubtotal, useCartStore } from '@/stores/cart'
import { useHydrated } from '@/stores/use-hydrated'
import { createClient } from '@/lib/supabase/client'
import { useEffect } from 'react'

export function CartContent({ isSignedIn }: { isSignedIn: boolean }) {
  const hydrated = useHydrated()
  const items = useCartStore(selectCartItems)
  const subtotal = useCartStore(selectCartSubtotal)
  const setQuantity = useCartStore((state) => state.setQuantity)
  const removeItem = useCartStore((state) => state.removeItem)
  const setItems = useCartStore((state) => state.setItems)

  async function syncItem(productId: string, quantity: number) {
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return
    await fetch('/api/cart/items', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ productId, quantity }),
    })
  }

  async function deleteItem(productId: string) {
    removeItem(productId)
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return
    await fetch(`/api/cart/items?productId=${encodeURIComponent(productId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
  }

  useEffect(() => {
    if (!hydrated || !isSignedIn) return
    let active = true
    const supabase = createClient()
    let channel: ReturnType<typeof supabase.channel> | null = null

    const load = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return
      const response = await fetch('/api/cart', {
        headers: { Authorization: `Bearer ${session.access_token}` },
      })
      if (!response.ok) return
      const result = await response.json()
      if (active) setItems(result.items ?? [])
      if (!channel) {
        channel = supabase
          .channel(`cart:${session.user.id}`)
          .on('postgres_changes', {
            event: '*',
            schema: 'public',
            table: 'cart_items',
            filter: `user_id=eq.${session.user.id}`,
          }, () => void load())
          .subscribe()
      }
    }
    void load()
    return () => {
      active = false
      if (channel) void supabase.removeChannel(channel)
    }
  // setItems is a stable Zustand action; the effect intentionally runs on hydration/auth changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, isSignedIn])

  if (!hydrated) {
    return (
      <main className="mx-auto max-w-5xl p-4 py-16" aria-live="polite">
        <p className="text-center text-sm text-muted-foreground">Loading your cart…</p>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-5xl p-4 py-10">
      <h1 className="text-3xl font-bold">Your cart</h1>
      {!items.length ? (
        <div className="mt-8 rounded-xl border bg-card p-8 text-center shadow-sm">
          <p className="text-muted-foreground">Your cart is empty.</p>
          <Link href="/products" className={`${buttonVariants()} mt-4`}>Browse parts</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.productId} className="grid gap-4 rounded-xl border bg-card p-4 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:items-center">
                <div className="min-w-0 flex-1">
                  <Link href={`/products/${item.slug}`} className="font-medium hover:underline">{item.name}</Link>
                  <p className="text-sm text-muted-foreground">{formatPrice(item.price)} each</p>
                </div>
                <Input className="w-full sm:w-20" type="number" min={1} max={99} value={item.quantity}
                  aria-label={`Quantity for ${item.name}`}
                  onChange={(event) => {
                    const quantity = Number(event.target.value) || 1
                    setQuantity(item.productId, quantity)
                    if (isSignedIn) void syncItem(item.productId, quantity)
                  }} />
                <p className="font-semibold sm:w-24 sm:text-right">{formatPrice(item.price * item.quantity)}</p>
                <Button className="justify-self-end" variant="ghost" size="icon" aria-label={`Remove ${item.name}`} onClick={() => void deleteItem(item.productId)}>
                  <Trash2 className="h-4 w-4" aria-hidden />
                </Button>
              </div>
            ))}
          </div>
          <aside className="h-fit rounded-xl border p-5">
            <h2 className="font-semibold">Order summary</h2>
            <div className="mt-4 flex justify-between"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
            <p className="mt-4 text-sm text-muted-foreground">We’ll confirm availability, payment, and delivery with you directly.</p>
            {isSignedIn ? (
              <Link href="/checkout" className={`${buttonVariants()} mt-5 w-full`}>Checkout</Link>
            ) : (
              <Link href="/login?next=/checkout" className={`${buttonVariants()} mt-5 w-full`}>Sign in to continue</Link>
            )}
          </aside>
        </div>
      )}
    </main>
  )
}
