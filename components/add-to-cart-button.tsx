'use client'
import { useState } from 'react'
import { Plus, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCartStore } from '@/stores/cart'
import { createClient } from '@/lib/supabase/client'

export function AddToCartButton({
  productId,
  name,
  slug,
  price,
  image,
  disabled = false,
  label = 'Add to cart',
  className,
}: {
  productId: string
  name: string
  slug: string
  price: number
  image: string | null
  disabled?: boolean
  label?: string
  className?: string
}) {
  const addItem = useCartStore((s) => s.addItem)
  const [justAdded, setJustAdded] = useState(false)

  const handleAdd = async () => {
    addItem({ productId, name, slug, price, image }, 1)
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (session) {
      const currentQuantity = useCartStore.getState().items.find((item) => item.productId === productId)?.quantity ?? 1
      const response = await fetch('/api/cart/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ productId, quantity: currentQuantity }),
      })
      if (!response.ok) {
        console.error('Could not synchronize cart item with Supabase.')
      }
    }
    setJustAdded(true)
    setTimeout(() => setJustAdded(false), 1500)
  }

  return (
    <Button
      type="button"
      size="sm"
      className={className}
      onClick={handleAdd}
      disabled={disabled || justAdded}
      aria-label={`Add ${name} to cart`}
    >
      {justAdded ? (
        <>
          <Check className="mr-1 h-4 w-4" aria-hidden /> Added
        </>
      ) : (
        <>
          <Plus className="mr-1 h-4 w-4" aria-hidden /> {label}
        </>
      )}
    </Button>
  )
}
