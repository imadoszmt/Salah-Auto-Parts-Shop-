'use client'
import { useState } from 'react'
import { Plus, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCartStore } from '@/stores/cart'

export function AddToCartButton({
  productId,
  name,
  slug,
  price,
  image,
  disabled = false,
  label = 'Add to cart',
}: {
  productId: string
  name: string
  slug: string
  price: number
  image: string | null
  disabled?: boolean
  label?: string
}) {
  const addItem = useCartStore((s) => s.addItem)
  const [justAdded, setJustAdded] = useState(false)

  const handleAdd = () => {
    addItem({ productId, name, slug, price, image }, 1)
    setJustAdded(true)
    setTimeout(() => setJustAdded(false), 1500)
  }

  return (
    <Button
      type="button"
      size="sm"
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
