import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type CartItem = {
  productId: string
  quantity: number
  // display-only fields; server always recomputes real price/stock
  name: string
  slug: string
  price: number
  image: string | null
}

type CartState = {
  items: CartItem[]
  hasHydrated: boolean
  setHasHydrated: (v: boolean) => void
  setItems: (items: CartItem[]) => void
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void
  removeItem: (productId: string) => void
  setQuantity: (productId: string, quantity: number) => void
  clear: () => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,
      setHasHydrated: (v) => set({ hasHydrated: v }),
      setItems: (items) => set({ items }),
      addItem: (item, quantity = 1) => {
        const existing = get().items.find((i) => i.productId === item.productId)
        if (existing) {
          set({
            items: get().items.map((i) =>
              i.productId === item.productId
                ? { ...i, quantity: Math.min(99, i.quantity + quantity) }
                : i
            ),
          })
        } else {
          set({ items: [...get().items, { ...item, quantity: Math.min(99, Math.max(1, quantity)) }] })
        }
      },
      removeItem: (productId) =>
        set({ items: get().items.filter((i) => i.productId !== productId) }),
      setQuantity: (productId, quantity) =>
        set({
          items: get().items.map((i) =>
            i.productId === productId
              ? { ...i, quantity: Math.min(99, Math.max(1, quantity)) }
              : i
          ),
        }),
      clear: () => set({ items: [] }),
    }),
    {
      name: 'salah-auto-parts-cart',
      skipHydration: true,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)

// Selectors
export const selectCartItems = (s: CartState) => s.items
export const selectCartCount = (s: CartState) =>
  s.items.reduce((sum, i) => sum + i.quantity, 0)
export const selectCartSubtotal = (s: CartState) =>
  s.items.reduce((sum, i) => sum + i.quantity * i.price, 0)
