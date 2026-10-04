'use client'

import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useCartStore } from '@/stores/cart'

export function CheckoutForm({ email }: { email: string }) {
  const router = useRouter()
  const items = useCartStore((state) => state.items)
  const clear = useCartStore((state) => state.clear)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')
    const data = new FormData(event.currentTarget)
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: data.get('fullName'),
        email: data.get('email'),
        phone: data.get('phone'),
        address: data.get('address'),
        city: data.get('city'),
        postalCode: data.get('postalCode'),
        notes: data.get('notes'),
        items: items.map(({ productId, quantity }) => ({ productId, quantity })),
      }),
    })
    const result = await response.json()
    if (!response.ok) {
      setError(result.error ?? 'Unable to place your order.')
      setLoading(false)
      return
    }
    clear()
    router.push(`/account?ordered=${result.orderNumber}`)
    router.refresh()
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-4 rounded-xl border p-6">
      <div className="space-y-2"><Label htmlFor="fullName">Full name</Label><Input id="fullName" name="fullName" required /></div>
      <div className="space-y-2">
        <Label htmlFor="email">Confirmation email</Label>
        <Input id="email" name="email" type="email" defaultValue={email} required />
        <p className="text-xs text-muted-foreground">Your order confirmation will be sent to this address.</p>
      </div>
      <div className="space-y-2"><Label htmlFor="phone">Phone</Label><Input id="phone" name="phone" required /></div>
      <div className="space-y-2"><Label htmlFor="address">Address</Label><Input id="address" name="address" required /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label htmlFor="city">City</Label><Input id="city" name="city" required /></div>
        <div className="space-y-2"><Label htmlFor="postalCode">Postal code</Label><Input id="postalCode" name="postalCode" /></div>
      </div>
      <div className="space-y-2"><Label htmlFor="notes">Notes (optional)</Label><Input id="notes" name="notes" /></div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={loading || !items.length}>{loading ? 'Placing order…' : 'Place order'}</Button>
    </form>
  )
}
