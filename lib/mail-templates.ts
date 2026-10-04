/**
 * Utility functions that generate the HTML and plain‑text bodies used by the
 * mailer. They were previously embedded inside `mailgun.ts`; extracting them
 * keeps the mailer file focused on transport concerns.
 */

const esc = (s: string) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")

const currency = process.env.NEXT_PUBLIC_CURRENCY ?? "USD"
const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(n)

type MailItem = {
  name: string
  sku: string
  quantity: number
  unit_price: number
  subtotal: number
}

function itemsTableHtml(items: MailItem[]) {
  const rows = items
    .map(
      (i) => `
        <tr>
          <td style="padding:8px;border-bottom:1px solid #eee;">${esc(i.name)} (${esc(
            i.sku
          )})</td>
          <td style="padding:8px;border-bottom:1px solid #eee;text-align:center;">${i.quantity}</td>
          <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">${fmt(
            i.unit_price
          )}</td>
          <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">${fmt(
            i.subtotal
          )}</td>
        </tr>`
    )
    .join("")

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
  return Object.values(addr)
    .filter(Boolean)
    .map(String)
    .map(esc)
    .join(", ")
}

/**
 * Order‑confirmation e‑mail (sent to the customer).
 */
export function renderOrderConfirmation(data: {
  order_number: number | string
  public_token: string
  customer_name: string
  email: string
  phone: string
  shipping_address: Record<string, unknown>
  total_amount: number
  notes?: string | null
  items: MailItem[]
}) {
  const { order_number, public_token, customer_name, shipping_address, total_amount, items } = data
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ""
  const orderLink = `${appUrl}/order/${public_token}`

  const body = `
    <p>Hi ${esc(customer_name)},</p>
    <p>Thanks for your order! Here are the details of order <strong>#${esc(
      String(order_number)
    )}</strong>.</p>
    ${itemsTableHtml(items)}
    <p style="text-align:right;font-weight:bold;margin-top:12px;">Total: ${fmt(total_amount)}</p>
    <p><strong>Delivery address:</strong><br/>${addressText(shipping_address)}</p>
    <p>We will contact you shortly to confirm and arrange payment. Payment is arranged directly with the shop (cash on delivery, transfer, or pickup) — no online payment is taken.</p>
    ${process.env.NEXT_PUBLIC_SHOP_PHONE ? `<p>Questions? Call us at ${esc(process.env.NEXT_PUBLIC_SHOP_PHONE)}.</p>` : ''}
    <p><a href="${orderLink}" style="color:#2563eb;">View your order</a></p>
  `

  const text = `Hi ${customer_name},\n\nThanks for your order #${order_number}.\nTotal: ${fmt(
    total_amount
  )}\nWe will contact you shortly to confirm and arrange payment.\nView your order: ${orderLink}`

  return { html: wrapper('Order received', body), text }
}

/**
 * Admin/shop notification e‑mail (sent when a new order is placed).
 */
export function renderShopNotification(data: {
  order_number: number | string
  public_token: string
  customer_name: string
  email: string
  phone: string
  shipping_address: Record<string, unknown>
  total_amount: number
  notes?: string | null
  items: MailItem[]
}) {
  const { order_number, customer_name, email, phone, shipping_address, total_amount, notes, items } = data

  const body = `
    <p>New order <strong>#${esc(String(order_number))}</strong> was placed.</p>
    <p><strong>Customer:</strong> ${esc(customer_name)}<br/>
       <strong>Email:</strong> ${esc(email)}<br/>
       <strong>Phone:</strong> ${esc(phone)}</p>
    ${itemsTableHtml(items)}
    <p style="text-align:right;font-weight:bold;margin-top:12px;">Total: ${fmt(total_amount)}</p>
    <p><strong>Delivery address:</strong><br/>${addressText(shipping_address)}</p>
    ${notes ? `<p><strong>Notes:</strong> ${esc(notes)}</p>` : ''}
  `

  const text = `New order #${order_number}\nCustomer: ${customer_name} (${email}, ${phone})\nTotal: ${fmt(total_amount)}`

  return { html: wrapper('New order', body), text }
}
