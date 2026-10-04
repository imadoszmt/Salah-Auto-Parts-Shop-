'use client'

import Link from 'next/link'
import { Trash2 } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatPrice } from '@/lib/constants'
import { selectCartItems, selectCartSubtotal, useCartStore } from '@/stores/cart'
import { useHydrated } from '@/stores/use-hydrated'

export function CartContent({ isSignedIn }: { isSignedIn: boolean }) {
  const hydrated = useHydrated()
  const items = useCartStore(selectCartItems)
  const subtotal = useCartStore(selectCartSubtotal)
  const setQuantity = useCartStore((state) => state.setQuantity)
  const removeItem = useCartStore((state) => state.removeItem)

  if (!hydrated) {
    return <main className="mx-auto max-w-5xl p-4 py-12"><p>Loading your cart…</p></main>
  }

  return (
    <main className="mx-auto max-w-5xl p-4 py-10">
      <h1 className="text-3xl font-bold">Your cart</h1>
      {!items.length ? (
        <div className="mt-8 rounded-xl border p-8 text-center">
          <p className="text-muted-foreground">Your cart is empty.</p>
          <Link href="/products" className={`${buttonVariants()} mt-4`}>Browse parts</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.productId} className="flex items-center gap-4 rounded-xl border p-4">
                <div className="min-w-0 flex-1">
                  <Link href={`/products/${item.slug}`} className="font-medium hover:underline">{item.name}</Link>
                  <p className="text-sm text-muted-foreground">{formatPrice(item.price)} each</p>
                </div>
                <Input className="w-20" type="number" min={1} max={99} value={item.quantity}
                  aria-label={`Quantity for ${item.name}`}
                  onChange={(event) => setQuantity(item.productId, Number(event.target.value) || 1)} />
                <p className="w-24 text-right font-semibold">{formatPrice(item.price * item.quantity)}</p>
                <Button variant="ghost" size="icon" aria-label={`Remove ${item.name}`} onClick={() => removeItem(item.productId)}>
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
