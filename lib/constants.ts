export const SHOP_NAME = 'Salah Auto Parts'
export const SHOP_PHONE = process.env.NEXT_PUBLIC_SHOP_PHONE ?? ''
export const CURRENCY = process.env.NEXT_PUBLIC_CURRENCY ?? 'USD'

export const PAYMENT_NOTICE =
  'Payment is arranged directly with the shop after you place your order. No online payment is collected — we accept cash on delivery, bank transfer, or in-store pickup.'

export const RETURN_WARRANTY_POLICY = `
We want you to be happy with every part you buy.

- Unused parts in original packaging can be returned within 14 days of delivery for a refund or exchange.
- Electrical parts and special-order items are non-returnable once installed.
- Manufacturer warranty terms apply to each product and are honored through Salah Auto Parts.
- Contact us with your order number before returning any item so we can arrange collection or drop-off.
`.trim()

export function formatPrice(amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: CURRENCY,
  }).format(amount)
}
