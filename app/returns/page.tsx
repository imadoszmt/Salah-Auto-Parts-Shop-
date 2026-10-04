import { RETURN_WARRANTY_POLICY, SHOP_NAME, SHOP_PHONE } from '@/lib/constants'

export const metadata = {
  title: 'Returns and warranty',
  description: `Returns, exchanges, and warranty information for ${SHOP_NAME}.`,
}

export default function ReturnsPage() {
  return (
    <main className="mx-auto max-w-3xl p-4 py-12">
      <p className="text-sm font-medium text-primary">{SHOP_NAME}</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
        Returns and warranty
      </h1>
      <p className="mt-4 text-muted-foreground">
        Please review these guidelines before returning a part. Contact us with your order
        number so we can confirm the next steps.
      </p>

      <div className="mt-8 space-y-6">
        <section className="rounded-xl border p-6">
          <h2 className="text-xl font-semibold">Returns and exchanges</h2>
          <p className="mt-3 text-muted-foreground">
            Unused parts in their original packaging can be returned within 14 days of delivery
            for a refund or exchange. Please do not install a part if you are unsure it is the
            correct fit; contact us first.
          </p>
        </section>
        <section className="rounded-xl border p-6">
          <h2 className="text-xl font-semibold">Warranty</h2>
          <p className="mt-3 text-muted-foreground">
            Manufacturer warranty terms apply to each product and are honored through {SHOP_NAME}.
            Keep your order information and contact us before sending a product back.
          </p>
        </section>
        <section className="rounded-xl border p-6">
          <h2 className="text-xl font-semibold">Exceptions</h2>
          <p className="mt-3 text-muted-foreground">
            Electrical parts and special-order items are non-returnable once installed, unless a
            manufacturer warranty requires otherwise. Items must be returned in a condition that
            allows inspection.
          </p>
        </section>
      </div>

      <p className="mt-8 whitespace-pre-line text-sm text-muted-foreground">
        {RETURN_WARRANTY_POLICY}
      </p>
      {SHOP_PHONE && (
        <p className="mt-6 text-sm">
          Questions? <a href={`tel:${SHOP_PHONE}`} className="text-primary hover:underline">{SHOP_PHONE}</a>
        </p>
      )}
    </main>
  )
}
