export type Category = {
  id: string
  slug: string
  name: string
}

export type Product = {
  id: string
  sku: string
  slug: string
  name: string
  description: string | null
  price: number
  stock_quantity: number
  category_id: string | null
  brand: string | null
  images: string[]
  is_universal: boolean
  is_active: boolean
  category?: Category | null
}

export type ProductListItem = {
  id: string
  sku: string
  slug: string
  name: string
  price: number
  stock_quantity: number
  brand: string | null
  images: string[]
  is_universal: boolean
}

export type Vehicle = {
  year: number
  make: string
  model: string
}

export type FitStatus = 'fits' | 'does-not-fit' | 'universal' | 'unknown'

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'

export type OrderItem = {
  id: string
  sku: string
  name: string
  quantity: number
  unit_price: number
  subtotal: number
}

export type Order = {
  id: string
  public_token: string
  order_number: number
  user_id: string | null
  email: string
  customer_name: string
  phone: string
  shipping_address: Record<string, unknown>
  notes: string | null
  status: OrderStatus
  subtotal: number
  total_amount: number
  created_at: string
}
