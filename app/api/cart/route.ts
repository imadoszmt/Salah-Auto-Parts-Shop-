import { NextResponse } from 'next/server'
import { getRequestUser } from '@/lib/cart-api'

export async function GET(request: Request) {
  const session = await getRequestUser(request)
  if (!session) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 })

  const { data, error } = await session.client
    .from('cart_items')
    .select('product_id, quantity, products(id, slug, name, price, images, stock_quantity)')
    .eq('user_id', session.user.id)
  if (error) return NextResponse.json({ error: 'Could not load cart.' }, { status: 500 })

  const items = (data ?? []).map((row) => {
    const product = Array.isArray(row.products) ? row.products[0] : row.products
    return {
      productId: row.product_id,
      quantity: row.quantity,
      name: product?.name ?? 'Product',
      slug: product?.slug ?? '',
      price: Number(product?.price ?? 0),
      image: product?.images?.find((image: string) => !image.startsWith('/placeholder-')) ?? null,
      stockQuantity: product?.stock_quantity ?? 0,
    }
  })
  return NextResponse.json({ items })
}

export async function DELETE(request: Request) {
  const session = await getRequestUser(request)
  if (!session) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 })
  const { error } = await session.client.from('cart_items').delete().eq('user_id', session.user.id)
  if (error) return NextResponse.json({ error: 'Could not clear cart.' }, { status: 500 })
  return NextResponse.json({ ok: true })
}
