import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { formatPrice } from '@/lib/constants'
import { primaryImagePath, storageImageUrl } from '@/lib/image-url'

export default async function Products({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('products')
    .select('id, slug, name, price, brand, sku, images')
    .eq('is_active', true)
    .order('name')

  const term = (q ?? '').replace(/[%,()]/g, ' ').trim()
  if (term) {
    query = query.or(
      `name.ilike.%${term}%,sku.ilike.%${term}%,brand.ilike.%${term}%`
    )
  }

  const { data: products, error } = await query

  return (
    <main className="mx-auto max-w-5xl p-4">
      <h1 className="mb-4 text-2xl font-bold">
        {term ? `Results for "${term}"` : 'All parts'}
      </h1>

      {error && (
        <p className="text-red-600">
          Could not load products. Check your Supabase settings.
        </p>
      )}

      {!error && !products?.length && <p>No parts found.</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
              <p className="text-sm text-gray-500">
                {p.brand} · {p.sku}
              </p>
              <p className="mt-2 font-bold">{formatPrice(Number(p.price))}</p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  )
}
