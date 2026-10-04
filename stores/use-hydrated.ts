'use client'
import { useEffect, useState } from 'react'
import { useCartStore } from '@/stores/cart'

/** Returns true once the cart store has rehydrated from localStorage on the client. */
export function useHydrated() {
  const hasHydrated = useCartStore((s) => s.hasHydrated)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
    if (!hasHydrated) {
      useCartStore.persist.rehydrate()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return mounted && hasHydrated
}
