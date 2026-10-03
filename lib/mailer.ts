import nodemailer from "nodemailer"

/**
 * Helper that builds a Nodemailer transporter from environment variables.
 * The same env vars are used both locally and on Vercel.
 */
function getTransporter() {
  const host = process.env.SMTP_HOST
  const port = Number(process.env.SMTP_PORT)
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS

  if (!host || !port || !user || !pass) {
    throw new Error(
      "SMTP configuration missing – please set SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASS"
    )
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465, // true for 465 (SSL), false for other ports (STARTTLS)
    auth: { user, pass },
  })
}

/**
 * Low‑level send function used by the two public helpers below.
 */
async function sendMail({
  to,
  subject,
  html,
  text,
}: {
  to: string
  subject: string
  html: string
  text: string
}) {
  const transporter = getTransporter()
  const from = process.env.MAIL_FROM
  if (!from) throw new Error("MAIL_FROM environment variable is required")

  const info = await transporter.sendMail({
    from,
    to,
    subject,
    html,
    text,
  })
  console.log("📧 Email sent:", info.messageId)
  return info
}

// ---------------------------------------------------------------------------
//  Public API – keep the same signatures that the old Mailgun wrapper used.
// ---------------------------------------------------------------------------
import { renderOrderConfirmation, renderShopNotification } from "./mail-templates"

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

/**
 * Sends the order‑confirmation e‑mail to the customer.
 */
export async function sendOrderConfirmation(
  order: MailOrder,
  items: MailOrderItem[]
) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ""
  const orderLink = `${appUrl}/order/${order.public_token}`

  const { html, text } = renderOrderConfirmation({ ...order, items })

  await sendMail({
    to: order.email,
    subject: `Your order #${order.order_number} at Salah Auto Parts`,
    html,
    text,
  })
}

/**
 * Sends a notification e‑mail to the shop (admin) when a new order arrives.
 */
export async function sendShopNotification(
  order: MailOrder,
  items: MailOrderItem[]
) {
  const notifyTo = process.env.SHOP_NOTIFY_EMAIL
  if (!notifyTo) return

  const { html, text } = renderShopNotification({ ...order, items })

  await sendMail({
    to: notifyTo,
    subject: `New order #${order.order_number}`,
    html,
    text,
  })
}
