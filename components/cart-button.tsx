'use client'
import { ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCartStore, selectCartCount } from '@/stores/cart'
import { useHydrated } from '@/stores/use-hydrated'

export function CartButton() {
  const count = useCartStore(selectCartCount)
  const hydrated = useHydrated()

  return (
    <a
      href="/cart"
      className="relative inline-flex items-center justify-center rounded-lg border border-border bg-background p-2 hover:bg-accent transition-colors min-h-11 min-w-11"
      aria-label={`Cart, ${hydrated ? count : 0} items`}
    >
      <ShoppingCart className="h-5 w-5" aria-hidden />
      {hydrated && count > 0 && (
        <span
          className="absolute -top-1.5 -right-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-medium text-primary-foreground"
          aria-hidden
        >
          {count}
        </span>
      )}
    </a>
  )
}
