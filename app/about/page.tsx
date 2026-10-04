import { SHOP_NAME, SHOP_PHONE } from '@/lib/constants'

export const metadata = {
  title: 'About us',
  description: `Learn more about ${SHOP_NAME} and how we help drivers find the right parts.`,
}

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-4xl p-4 py-12">
      <div className="max-w-2xl">
        <p className="text-sm font-medium text-primary">About {SHOP_NAME}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          The right part, with straightforward service.
        </h1>
        <p className="mt-5 text-lg text-muted-foreground">
          We help drivers and workshops find quality replacement parts for their vehicles
          without guesswork. Browse our catalog, check fitment, and contact us when you are
          ready to order.
        </p>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        <section className="rounded-xl border p-5">
          <h2 className="font-semibold">Quality parts</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            We list dependable parts from established brands and provide clear product details.
          </p>
        </section>
        <section className="rounded-xl border p-5">
          <h2 className="font-semibold">Fitment first</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Select your vehicle to narrow the catalog and reduce the risk of ordering the wrong part.
          </p>
        </section>
        <section className="rounded-xl border p-5">
          <h2 className="font-semibold">Direct support</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            We confirm availability, payment, and delivery with you directly before fulfillment.
          </p>
        </section>
      </div>

      <section className="mt-10 rounded-xl bg-muted/50 p-6">
        <h2 className="text-xl font-semibold">Need help choosing a part?</h2>
        <p className="mt-2 text-muted-foreground">
          Have your vehicle year, make, model, and part details ready. Our team can help confirm
          compatibility before you place an order.
        </p>
        {SHOP_PHONE && (
          <a href={`tel:${SHOP_PHONE}`} className="mt-4 inline-block font-medium text-primary hover:underline">
            Call {SHOP_PHONE}
          </a>
        )}
      </section>
    </main>
  )
}
