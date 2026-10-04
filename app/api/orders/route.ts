import { NextResponse } from 'next/server'
import { checkoutSchema } from '@/lib/schemas'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { sendOrderConfirmation, sendShopNotification, type MailOrder, type MailOrderItem } from '@/lib/mailer'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please sign in before checkout.' }, { status: 401 })

  let input: unknown
  try {
    input = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }
  const parsed = checkoutSchema.safeParse(input)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid checkout details.' }, { status: 400 })

  const admin = createAdminClient()
  const { data, error } = await admin.rpc('place_order', {
    p_email: parsed.data.email,
    p_name: parsed.data.fullName,
    p_phone: parsed.data.phone,
    p_address: { address: parsed.data.address, city: parsed.data.city, postalCode: parsed.data.postalCode ?? '' },
    p_notes: parsed.data.notes ?? '',
    p_user_id: user.id,
    p_items: parsed.data.items.map(({ productId, quantity }) => ({
      product_id: productId,
      quantity,
    })),
  })
  if (error) {
    console.error('Order placement failed:', error.message)
    return NextResponse.json({ error: 'Unable to place the order. Please check stock and try again.' }, { status: 400 })
  }
  const order = Array.isArray(data) ? data[0] : data
  if (!order?.o_id || !order?.o_number || !order?.o_token) {
    console.error('Order placement returned an invalid result.')
    return NextResponse.json({ error: 'The order was created but could not be confirmed. Please contact the shop.' }, { status: 500 })
  }

  const { data: savedOrder, error: orderReadError } = await admin
    .from('orders')
    .select('order_number, public_token, customer_name, email, phone, shipping_address, total_amount, notes')
    .eq('id', order.o_id)
    .single()
  const { data: savedItems, error: itemReadError } = await admin
    .from('order_items')
    .select('name, sku, quantity, unit_price, subtotal')
    .eq('order_id', order.o_id)
    .order('id')

  if (orderReadError || itemReadError || !savedOrder || !savedItems) {
    console.error('Order was created but could not be loaded for notification:', orderReadError?.message ?? itemReadError?.message)
    return NextResponse.json({ orderNumber: order.o_number, warning: 'Order placed, but notification could not be prepared.' })
  }

  const mailOrder = savedOrder as MailOrder
  const mailItems = savedItems as MailOrderItem[]
  let customerEmailSent = false
  let shopEmailSent = false
  try {
    await sendOrderConfirmation(mailOrder, mailItems)
    customerEmailSent = true
  } catch (mailError) {
    console.error('Customer order confirmation failed:', mailError)
  }
  try {
    await sendShopNotification(mailOrder, mailItems)
    shopEmailSent = true
  } catch (mailError) {
    console.error('Shop order notification failed:', mailError)
  }

  if (customerEmailSent && shopEmailSent) {
    await admin
      .from('orders')
      .update({ confirmation_email_sent_at: new Date().toISOString() })
      .eq('id', order.o_id)
  } else {
    return NextResponse.json({
      orderNumber: order.o_number,
      warning: customerEmailSent
        ? 'Order placed and confirmation sent, but the shop notification could not be sent.'
        : 'Order placed, but the purchaser confirmation could not be sent.',
    })
  }

  return NextResponse.json({ orderNumber: order?.o_number })
}
