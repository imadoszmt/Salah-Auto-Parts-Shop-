import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { formatPrice } from '@/lib/constants'
import { primaryImagePath, storageImageUrl } from '@/lib/image-url'

export default async function Home() {
  const supabase = await createClient()
  const { data: products } = await supabase
    .from('products')
    .select('id, slug, name, price, brand, images')
    .eq('is_active', true)
    .order('name')
    .limit(8)

  return (
    <main className="mx-auto max-w-5xl p-4">
      <section className="py-10 text-center">
        <h1 className="text-3xl font-bold">Quality car parts, delivered</h1>
        <p className="mt-2 text-gray-600">
          Order online. We call you to confirm and arrange payment.
        </p>
        <Link
          href="/products"
          className="mt-4 inline-block rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white"
        >
          Browse all parts
        </Link>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {products?.map((p) => (
          <Link
            key={p.id}
            href={`/products/${p.slug}`}
            className="overflow-hidden rounded-xl border hover:shadow"
          >
            <div className="flex aspect-square items-center justify-center bg-muted">
              {primaryImagePath(p.images) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={storageImageUrl(primaryImagePath(p.images)!)}
                  alt={p.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-sm text-muted-foreground">No image</span>
              )}
            </div>
            <div className="p-4">
              <h2 className="font-semibold">{p.name}</h2>
              <p className="text-sm text-gray-500">{p.brand}</p>
              <p className="mt-2 font-bold">{formatPrice(Number(p.price))}</p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  )
}
