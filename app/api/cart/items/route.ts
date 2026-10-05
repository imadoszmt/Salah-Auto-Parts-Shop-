import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getRequestUser } from '@/lib/cart-api'

const itemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().min(1).max(99),
})

async function body(request: Request) {
  const parsed = itemSchema.safeParse(await request.json())
  return parsed.success ? parsed.data : null
}

export async function POST(request: Request) {
  const session = await getRequestUser(request)
  if (!session) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 })
  let item
  try { item = await body(request) } catch { item = null }
  if (!item) return NextResponse.json({ error: 'Invalid cart item.' }, { status: 400 })

  const { data: product } = await session.client
    .from('products').select('id, stock_quantity').eq('id', item.productId).eq('is_active', true).single()
  if (!product || product.stock_quantity < item.quantity) {
    return NextResponse.json({ error: 'Product is unavailable or out of stock.' }, { status: 400 })
  }
  const { error } = await session.client.from('cart_items').upsert({
    user_id: session.user.id, product_id: item.productId, quantity: item.quantity,
  })
  if (error) return NextResponse.json({ error: 'Could not update cart.' }, { status: 500 })
  return NextResponse.json({ ok: true })
}

export async function PATCH(request: Request) {
  return POST(request)
}

export async function DELETE(request: Request) {
  const session = await getRequestUser(request)
  if (!session) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 })
  const productId = new URL(request.url).searchParams.get('productId')
  if (!productId) return NextResponse.json({ error: 'productId is required.' }, { status: 400 })
  const { error } = await session.client.from('cart_items')
    .delete().eq('user_id', session.user.id).eq('product_id', productId)
  if (error) return NextResponse.json({ error: 'Could not remove cart item.' }, { status: 500 })
  return NextResponse.json({ ok: true })
}
