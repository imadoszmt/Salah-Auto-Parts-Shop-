import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { formatPrice } from '@/lib/constants'

export default async function Products({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('products')
    .select('id, slug, name, price, brand, sku')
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
            className="rounded-xl border p-4 hover:shadow"
          >
            <h2 className="font-semibold">{p.name}</h2>
            <p className="text-sm text-gray-500">
              {p.brand} · {p.sku}
            </p>
            <p className="mt-2 font-bold">{formatPrice(Number(p.price))}</p>
          </Link>
        ))}
      </div>
    </main>
  )
}
