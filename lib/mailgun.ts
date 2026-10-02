import 'server-only'

const esc = (s: string) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

async function send(to: string, subject: string, html: string, text: string) {
  const body = new FormData()
  body.append('from', process.env.MAILGUN_FROM!)
  body.append('to', to)
  body.append('subject', subject)
  body.append('html', html)
  body.append('text', text)

  const res = await fetch(
    `${process.env.MAILGUN_API_BASE}/v3/${process.env.MAILGUN_DOMAIN}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization:
          'Basic ' + Buffer.from(`api:${process.env.MAILGUN_API_KEY}`).toString('base64'),
      },
      body,
    }
  )

  if (!res.ok) {
    throw new Error(`Mailgun ${res.status}: ${await res.text()}`)
  }
}

export type MailOrderItem = {
  name: string
  sku: string
  quantity: number
  unit_price: number
  subtotal: number
}

export type MailOrder = {
  order_number: number | string
  public_token: string
  customer_name: string
  email: string
  phone: string
  shipping_address: Record<string, unknown>
  total_amount: number
  notes?: string | null
}

const currency = process.env.NEXT_PUBLIC_CURRENCY ?? 'USD'
const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(n)

function itemsTableHtml(items: MailOrderItem[]) {
  const rows = items
    .map(
      (i) => `
      <tr>
        <td style="padding:8px;border-bottom:1px solid #eee;">${esc(i.name)} (${esc(i.sku)})</td>
        <td style="padding:8px;border-bottom:1px solid #eee;text-align:center;">${i.quantity}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">${fmt(i.unit_price)}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">${fmt(i.subtotal)}</td>
      </tr>`
    )
    .join('')

  return `
    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      <thead>
        <tr>
          <th style="text-align:left;padding:8px;border-bottom:2px solid #ddd;">Item</th>
          <th style="text-align:center;padding:8px;border-bottom:2px solid #ddd;">Qty</th>
          <th style="text-align:right;padding:8px;border-bottom:2px solid #ddd;">Price</th>
          <th style="text-align:right;padding:8px;border-bottom:2px solid #ddd;">Subtotal</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>`
}

function wrapper(title: string, bodyHtml: string) {
  return `<!doctype html>
  <html>
    <body style="margin:0;padding:0;background:#f4f4f5;font-family:Arial,Helvetica,sans-serif;color:#18181b;">
      <div style="max-width:600px;margin:0 auto;padding:24px;">
        <div style="background:#fff;border-radius:12px;padding:24px;">
          <h1 style="font-size:20px;margin:0 0 16px;">${esc(title)}</h1>
          ${bodyHtml}
        </div>
        <p style="text-align:center;color:#71717a;font-size:12px;margin-top:16px;">
          Salah Auto Parts${process.env.NEXT_PUBLIC_SHOP_PHONE ? ' &middot; ' + esc(process.env.NEXT_PUBLIC_SHOP_PHONE) : ''}
        </p>
      </div>
    </body>
  </html>`
}

function addressText(addr: Record<string, unknown>) {
  return Object.values(addr).filter(Boolean).map(String).map(esc).join(', ')
}

export async function sendOrderConfirmation(order: MailOrder, items: MailOrderItem[]) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ''
  const orderLink = `${appUrl}/order/${order.public_token}`

  const body = `
    <p>Hi ${esc(order.customer_name)},</p>
    <p>Thanks for your order! Here are the details of order <strong>#${esc(
      String(order.order_number)
    )}</strong>.</p>
    ${itemsTableHtml(items)}
    <p style="text-align:right;font-weight:bold;margin-top:12px;">Total: ${fmt(order.total_amount)}</p>
    <p><strong>Delivery address:</strong><br/>${addressText(order.shipping_address)}</p>
    <p>We will contact you shortly to confirm and arrange payment. Payment is arranged directly with the shop (cash on delivery, transfer, or pickup) — no online payment is taken.</p>
    ${process.env.NEXT_PUBLIC_SHOP_PHONE ? `<p>Questions? Call us at ${esc(process.env.NEXT_PUBLIC_SHOP_PHONE)}.</p>` : ''}
    <p><a href="${orderLink}" style="color:#2563eb;">View your order</a></p>
  `

  const text = `Hi ${order.customer_name},\n\nThanks for your order #${order.order_number}.\nTotal: ${fmt(
    order.total_amount
  )}\nWe will contact you shortly to confirm and arrange payment.\nView your order: ${orderLink}`

  await send(
    order.email,
    `Your order #${order.order_number} at Salah Auto Parts`,
    wrapper('Order received', body),
    text
  )
}

export async function sendShopNotification(order: MailOrder, items: MailOrderItem[]) {
  const notifyTo = process.env.SHOP_NOTIFY_EMAIL
  if (!notifyTo) return

  const body = `
    <p>New order <strong>#${esc(String(order.order_number))}</strong> was placed.</p>
    <p><strong>Customer:</strong> ${esc(order.customer_name)}<br/>
       <strong>Email:</strong> ${esc(order.email)}<br/>
       <strong>Phone:</strong> ${esc(order.phone)}</p>
    ${itemsTableHtml(items)}
    <p style="text-align:right;font-weight:bold;margin-top:12px;">Total: ${fmt(order.total_amount)}</p>
    <p><strong>Delivery address:</strong><br/>${addressText(order.shipping_address)}</p>
    ${order.notes ? `<p><strong>Notes:</strong> ${esc(order.notes)}</p>` : ''}
  `

  const text = `New order #${order.order_number}\nCustomer: ${order.customer_name} (${order.email}, ${order.phone})\nTotal: ${fmt(
    order.total_amount
  )}`

  await send(notifyTo, `New order #${order.order_number}`, wrapper('New order', body), text)
}
